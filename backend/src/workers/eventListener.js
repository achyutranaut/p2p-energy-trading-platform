const { ethers } = require('ethers');
const config = require('../config/env');
const Trade = require('../models/Trade');
const Order = require('../models/Order');
const Wallet = require('../models/Wallet');
const Transaction = require('../models/Transaction');
const Notification = require('../models/Notification');
const AuditLog = require('../models/AuditLog');
const Household = require('../models/Household');
const TradeSettlementArtifact = require('../contracts/TradeSettlement.json');
const { broadcastTradeSettled, broadcastOrderCancelled } = require('../services/socketService');

let listenerContract = null;
const processedEvents = new Set();

async function notifyHousehold(walletAddress, message, type = 'info') {
  try {
    const household = await Household.findOne({ walletAddress: walletAddress.toLowerCase() });
    if (household) {
      await Notification.create({
        householdId: household._id,
        message,
        type,
      });
    }
  } catch (err) {
    console.error('[EventListener] Failed to save notification:', err.message);
  }
}

async function processOrderEscrowed(seller, orderHash, amount, event) {
  const txHash = event?.log?.transactionHash || '0x';
  const logIndex = event?.log?.index ?? event?.log?.logIndex ?? 0;
  const eventKey = `${txHash}-${logIndex}`;

  if (processedEvents.has(eventKey)) return;
  processedEvents.add(eventKey);

  const sellerAddr = seller.toLowerCase();
  const amountKWh = (Number(amount) / 1e18).toFixed(2);

  console.log(`[EventListener] OrderEscrowed: Seller ${sellerAddr}, Hash ${orderHash}`);

  await notifyHousehold(
    sellerAddr,
    `Your sell order for ${amountKWh} kWh has been confirmed and locked in on-chain escrow.`,
    'success'
  );

  await AuditLog.create({
    actorId: sellerAddr,
    action: 'ORDER_ESCROWED_ONCHAIN',
    targetId: orderHash,
    metadata: { amount: amount.toString(), txHash, eventKey },
  });
}

async function processTradeSettled(buyer, seller, amount, price, orderHash, event) {
  const txHash = event?.log?.transactionHash || '0x';
  const logIndex = event?.log?.index ?? event?.log?.logIndex ?? 0;
  const blockNumber = event?.log?.blockNumber || 0;
  const eventKey = `${txHash}-${logIndex}`;

  if (processedEvents.has(eventKey)) return;
  processedEvents.add(eventKey);

  const buyerAddr = buyer.toLowerCase();
  const sellerAddr = seller.toLowerCase();

  console.log(`[EventListener] TradeSettled: Tx ${txHash}, Block ${blockNumber}`);

  try {
    // Check if Transaction record already exists (idempotency check)
    const existingTx = await Transaction.findOne({ txHash });
    if (!existingTx) {
      const trade = await Trade.findOne({
        status: { $in: ['pending', 'matched'] },
      }).sort({ createdAt: -1 });

      if (trade) {
        trade.status = 'settled';
        trade.txHash = txHash;
        await trade.save();

        await Transaction.create({
          tradeId: trade._id,
          from: sellerAddr,
          to: buyerAddr,
          amount: amount.toString(),
          txHash,
          blockNumber,
        });

        await Wallet.findOneAndUpdate({ address: buyerAddr }, { lastSyncedBlock: blockNumber }, { upsert: true });
        await Wallet.findOneAndUpdate({ address: sellerAddr }, { lastSyncedBlock: blockNumber }, { upsert: true });

        const amountKWh = (Number(amount) / 1e18).toFixed(2);
        await notifyHousehold(buyerAddr, `Received ${amountKWh} kWh renewable energy credits.`, 'success');
        await notifyHousehold(sellerAddr, `Delivered ${amountKWh} kWh energy credits to buyer.`, 'success');

        await AuditLog.create({
          action: 'TRADE_SETTLED_ONCHAIN',
          targetId: trade._id.toString(),
          metadata: { txHash, blockNumber, buyer: buyerAddr, seller: sellerAddr, eventKey },
        });

        broadcastTradeSettled(trade);
      }
    }
  } catch (err) {
    console.error('[EventListener] Error syncing TradeSettled event:', err);
  }
}

async function processOrderCancelled(orderHash, seller) {
  const sellerAddr = seller.toLowerCase();
  console.log(`[EventListener] OrderCancelled: Seller ${sellerAddr}`);

  try {
    const order = await Order.findOne({
      walletAddress: sellerAddr,
      status: 'open',
    }).sort({ createdAt: -1 });

    if (order) {
      order.status = 'cancelled';
      await order.save();

      await notifyHousehold(sellerAddr, `Order #${order._id.toString().slice(-8)} was cancelled and escrow tokens refunded.`, 'warning');
      await AuditLog.create({ actorId: sellerAddr, action: 'ORDER_CANCELLED_ONCHAIN', targetId: order._id.toString() });
      broadcastOrderCancelled(order);
    }
  } catch (err) {
    console.error('[EventListener] Error syncing OrderCancelled event:', err);
  }
}

let reconnectAttempts = 0;

function startEventListener() {
  if (!config.RPC_URL || !config.TRADE_SETTLEMENT_ADDRESS) {
    console.warn('[EventListener] Missing RPC_URL or TRADE_SETTLEMENT_ADDRESS — event listener skipped.');
    return;
  }

  try {
    const provider = new ethers.JsonRpcProvider(config.RPC_URL);
    listenerContract = new ethers.Contract(
      config.TRADE_SETTLEMENT_ADDRESS,
      TradeSettlementArtifact.abi,
      provider
    );

    console.log('[EventListener] Listening to on-chain TradeSettlement events at:', config.TRADE_SETTLEMENT_ADDRESS);
    reconnectAttempts = 0;

    listenerContract.on('OrderEscrowed', processOrderEscrowed);
    listenerContract.on('TradeSettled', processTradeSettled);
    listenerContract.on('OrderCancelled', processOrderCancelled);
    listenerContract.on('EmergencyPaused', (by) => {
      console.warn(`[EventListener] ⚠️ EMERGENCY PAUSED by ${by}`);
    });

  } catch (error) {
    console.error('[EventListener] Connection failed:', error.message);
    scheduleReconnect();
  }
}

function scheduleReconnect() {
  reconnectAttempts++;
  const backoff = Math.min(1000 * Math.pow(2, reconnectAttempts), 30000);
  console.log(`[EventListener] Reconnecting in ${backoff / 1000}s... (Attempt ${reconnectAttempts})`);
  setTimeout(startEventListener, backoff);
}

module.exports = { startEventListener };

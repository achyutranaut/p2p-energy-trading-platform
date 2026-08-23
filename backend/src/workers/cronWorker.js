const { ethers } = require('ethers');
const config = require('../config/env');
const Order = require('../models/Order');
const Wallet = require('../models/Wallet');
const AuditLog = require('../models/AuditLog');
const EnergyTokenArtifact = require('../contracts/EnergyToken.json');
const { broadcastOrderCancelled } = require('../services/socketService');

let intervalId = null;

async function expireStaleOrders() {
  try {
    const nowTimestamp = Math.floor(Date.now() / 1000);
    const expiredOrders = await Order.find({
      status: 'open',
      deadline: { $lt: nowTimestamp },
    });

    if (expiredOrders.length > 0) {
      console.log(`[CronWorker] Expiring ${expiredOrders.length} stale orders...`);
      for (const order of expiredOrders) {
        order.status = 'expired';
        await order.save();

        broadcastOrderCancelled(order);

        await AuditLog.create({
          action: 'ORDER_EXPIRED',
          targetId: order._id.toString(),
          metadata: { deadline: order.deadline, wallet: order.walletAddress },
        });
      }
    }
  } catch (err) {
    console.error('[CronWorker] Error in expireStaleOrders:', err.message);
  }
}

async function syncWalletBalances() {
  if (!config.RPC_URL || !config.ENERGY_TOKEN_ADDRESS) return;

  try {
    const provider = new ethers.JsonRpcProvider(config.RPC_URL);
    const tokenContract = new ethers.Contract(
      config.ENERGY_TOKEN_ADDRESS,
      EnergyTokenArtifact.abi,
      provider
    );

    const wallets = await Wallet.find().limit(50);
    for (const w of wallets) {
      try {
        const bal = await tokenContract.balanceOf(w.address);
        w.cachedBalance = bal.toString();
        await w.save();
      } catch {}
    }
  } catch (err) {
    // Silently continue if RPC unavailable
  }
}

function startCronWorker() {
  console.log('[CronWorker] Scheduled background jobs started (order expiry & balance sync).');
  // Run every 30 seconds
  intervalId = setInterval(async () => {
    await expireStaleOrders();
    await syncWalletBalances();
  }, 30 * 1000);

  // Initial immediate check
  expireStaleOrders();
}

function stopCronWorker() {
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }
}

module.exports = { startCronWorker, stopCronWorker };

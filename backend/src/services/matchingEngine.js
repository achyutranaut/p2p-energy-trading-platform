const Order = require("../models/Order");
const Trade = require("../models/Trade");
const { settleTradeOnChain } = require("./blockchainBridge");
const { broadcastOrderMatched, broadcastTradeSettled } = require("./socketService");

// In-memory mutex to ensure atomic matching execution without race conditions
let isMatchingLocked = false;
const matchingQueue = [];

async function tryMatchOrder(newOrder) {
  return new Promise((resolve, reject) => {
    matchingQueue.push({ newOrder, resolve, reject });
    processMatchingQueue();
  });
}

async function processMatchingQueue() {
  if (isMatchingLocked || matchingQueue.length === 0) return;
  isMatchingLocked = true;

  const { newOrder, resolve, reject } = matchingQueue.shift();

  try {
    const trades = await executeOrderMatching(newOrder);
    resolve(trades.length > 0 ? trades[0] : null);
  } catch (err) {
    reject(err);
  } finally {
    isMatchingLocked = false;
    processMatchingQueue();
  }
}

async function executeOrderMatching(newOrder) {
  let remainingAmount = BigInt(newOrder.amount);
  const createdTrades = [];

  const oppositeType = newOrder.type === "buy" ? "sell" : "buy";

  // Price filter: Buyers want price <= bid; Sellers want price >= ask
  const priceFilter =
    newOrder.type === "buy"
      ? { price: { $lte: newOrder.price } }
      : { price: { $gte: newOrder.price } };

  // Price-time priority: buy orders prioritize lowest ask, sell orders prioritize highest bid; oldest first
  const sortOrder =
    newOrder.type === "buy"
      ? { price: 1, createdAt: 1 }
      : { price: -1, createdAt: 1 };

  const candidates = await Order.find({
    type: oppositeType,
    status: "open",
    walletAddress: { $ne: newOrder.walletAddress.toLowerCase() }, // Prevent self-trading
    ...priceFilter,
  }).sort(sortOrder);

  for (const match of candidates) {
    if (remainingAmount <= 0n) break;

    const matchAmount = BigInt(match.amount);
    const tradeAmount = remainingAmount < matchAmount ? remainingAmount : matchAmount;

    // Update match order
    const matchRemaining = matchAmount - tradeAmount;
    if (matchRemaining === 0n) {
      match.status = "matched";
    } else {
      match.amount = matchRemaining.toString();
    }
    await match.save();

    // Update incoming order
    remainingAmount -= tradeAmount;
    if (remainingAmount === 0n) {
      newOrder.status = "matched";
      newOrder.amount = (BigInt(newOrder.amount) - (BigInt(newOrder.amount) - tradeAmount)).toString();
    } else {
      newOrder.amount = remainingAmount.toString();
    }
    await newOrder.save();

    const buyOrder = newOrder.type === "buy" ? newOrder : match;
    const sellOrder = newOrder.type === "sell" ? newOrder : match;

    const trade = await Trade.create({
      buyOrderId: buyOrder._id,
      sellOrderId: sellOrder._id,
      amount: tradeAmount.toString(),
      price: match.price, // Maker price executed
      status: "pending",
    });

    createdTrades.push(trade);

    broadcastOrderMatched({ order: newOrder, match, trade });

    // Fire-and-forget on-chain settlement
    settleOnChainAsync(trade, sellOrder, buyOrder, tradeAmount.toString());
  }

  return createdTrades;
}

async function settleOnChainAsync(trade, sellOrder, buyOrder, tradeAmount) {
  try {
    const { txHash } = await settleTradeOnChain({
      sellOrder: {
        sellerWalletAddress: sellOrder.walletAddress,
        amount: tradeAmount || sellOrder.amount,
        price: sellOrder.price,
        nonce: sellOrder.nonce,
        deadline: sellOrder.deadline,
      },
      buyerAddress: buyOrder.walletAddress,
    });

    trade.status = "settled";
    trade.txHash = txHash;
    await trade.save();
    broadcastTradeSettled(trade);
    console.log(`Trade ${trade._id} settled on-chain: ${txHash}`);
  } catch (err) {
    console.error(`Trade ${trade._id} settlement failed:`, err.message);
    trade.status = "failed";
    await trade.save();
  }
}

module.exports = { tryMatchOrder };
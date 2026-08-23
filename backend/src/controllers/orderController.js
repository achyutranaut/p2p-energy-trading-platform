const Order = require("../models/Order");
const { tryMatchOrder } = require("../services/matchingEngine");
const { broadcastOrderCreated, broadcastOrderCancelled } = require("../services/socketService");
const { getCache, setCache, invalidateCache } = require("../services/redisService");

async function createOrder(req, res) {
  const { type, amount, price, nonce, deadline, signature } = req.body;

  const order = await Order.create({
    householdId: req.user.householdId,
    walletAddress: req.user.walletAddress,
    type,
    amount,
    price,
    nonce,
    deadline,
    signature,
    status: "open",
  });

  await invalidateCache("orders:*");
  await invalidateCache("analytics:*");

  broadcastOrderCreated(order);

  const trade = await tryMatchOrder(order);

  res.status(201).json({ order, trade });
}

async function getOrders(req, res) {
  const { status } = req.query;
  const cacheKey = `orders:${status || "all"}`;

  const cached = await getCache(cacheKey);
  if (cached) {
    return res.json({ orders: cached, fromCache: true });
  }

  const filter = status ? { status } : {};
  const orders = await Order.find(filter).sort({ createdAt: -1 }).limit(100);

  await setCache(cacheKey, orders, 30); // Cache for 30s

  res.json({ orders, fromCache: false });
}

async function cancelOrder(req, res) {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ error: "Order not found" });

  if (order.householdId.toString() !== req.user.householdId) {
    return res.status(403).json({ error: "Not your order" });
  }

  order.status = "cancelled";
  await order.save();

  await invalidateCache("orders:*");
  await invalidateCache("analytics:*");

  broadcastOrderCancelled(order);

  res.json({ order });
}

module.exports = { createOrder, getOrders, cancelOrder };
import { BigInt, Bytes } from "@graphprotocol/graph-ts";
import {
  OrderEscrowed,
  TradeSettled,
  OrderCancelled,
  EmergencyPaused,
} from "../generated/TradeSettlement/TradeSettlement";
import { Order, Trade, Account, ProtocolStat } from "../generated/schema";

function getOrCreateAccount(addressHex: string): Account {
  let account = Account.load(addressHex);
  if (!account) {
    account = new Account(addressHex);
    account.totalEnergyBought = BigInt.fromI32(0);
    account.totalEnergySold = BigInt.fromI32(0);
    account.save();
  }
  return account;
}

function getOrCreateProtocolStat(): ProtocolStat {
  let stat = ProtocolStat.load("global");
  if (!stat) {
    stat = new ProtocolStat("global");
    stat.totalVolumeKWh = BigInt.fromI32(0);
    stat.totalTradesCount = BigInt.fromI32(0);
    stat.totalFeesCollected = BigInt.fromI32(0);
    stat.isPaused = false;
    stat.save();
  }
  return stat;
}

export function handleOrderEscrowed(event: OrderEscrowed): void {
  let seller = getOrCreateAccount(event.params.seller.toHexString());
  let orderId = event.params.orderHash.toHexString();

  let order = new Order(orderId);
  order.seller = seller.id;
  order.amount = event.params.amount;
  order.price = BigInt.fromI32(0);
  order.nonce = BigInt.fromI32(0);
  order.deadline = BigInt.fromI32(0);
  order.status = "ESCROWED";
  order.escrowTxHash = event.transaction.hash;
  order.createdAt = event.block.timestamp;
  order.save();
}

export function handleTradeSettled(event: TradeSettled): void {
  let buyer = getOrCreateAccount(event.params.buyer.toHexString());
  let seller = getOrCreateAccount(event.params.seller.toHexString());
  let orderId = event.params.orderHash.toHexString();

  let order = Order.load(orderId);
  if (order) {
    order.status = "SETTLED";
    order.settledAt = event.block.timestamp;
    order.save();
  }

  let tradeId = event.transaction.hash.toHexString() + "-" + event.logIndex.toString();
  let trade = new Trade(tradeId);
  trade.order = orderId;
  trade.buyer = buyer.id;
  trade.seller = seller.id;
  trade.amount = event.params.amount;
  trade.price = event.params.price;
  trade.fee = event.params.amount.times(BigInt.fromI32(50)).div(BigInt.fromI32(10000));
  trade.txHash = event.transaction.hash;
  trade.blockNumber = event.block.number;
  trade.timestamp = event.block.timestamp;
  trade.save();

  buyer.totalEnergyBought = buyer.totalEnergyBought.plus(event.params.amount);
  buyer.save();

  seller.totalEnergySold = seller.totalEnergySold.plus(event.params.amount);
  seller.save();

  let stats = getOrCreateProtocolStat();
  stats.totalVolumeKWh = stats.totalVolumeKWh.plus(event.params.amount);
  stats.totalTradesCount = stats.totalTradesCount.plus(BigInt.fromI32(1));
  stats.totalFeesCollected = stats.totalFeesCollected.plus(trade.fee);
  stats.save();
}

export function handleOrderCancelled(event: OrderCancelled): void {
  let orderId = event.params.orderHash.toHexString();
  let order = Order.load(orderId);
  if (order) {
    order.status = "CANCELLED";
    order.save();
  }
}

export function handleEmergencyPaused(event: EmergencyPaused): void {
  let stats = getOrCreateProtocolStat();
  stats.isPaused = true;
  stats.save();
}

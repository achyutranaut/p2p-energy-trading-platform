const { ethers } = require("ethers");
const config = require("../config/env");
const TradeSettlementArtifact = require("../contracts/TradeSettlement.json");

let provider;
let settlerWallet;
let tradeSettlementContract;

function initBridge() {
  if (!config.RPC_URL || !config.SETTLER_PRIVATE_KEY || !config.TRADE_SETTLEMENT_ADDRESS) {
    console.warn(
      "Blockchain bridge not initialized — missing RPC_URL, PRIVATE_KEY, or TRADE_SETTLEMENT_ADDRESS in .env"
    );
    return false;
  }

  provider = new ethers.JsonRpcProvider(config.RPC_URL);
  settlerWallet = new ethers.Wallet(config.SETTLER_PRIVATE_KEY, provider);
  tradeSettlementContract = new ethers.Contract(
    config.TRADE_SETTLEMENT_ADDRESS,
    TradeSettlementArtifact.abi,
    settlerWallet
  );

  console.log("Blockchain bridge initialized. Settler address:", settlerWallet.address);
  return true;
}

/**
 * Settles a matched trade on-chain by calling TradeSettlement.settleTrade().
 * Expects the sell order's original signed Order struct (seller, amount, price, nonce, deadline)
 * plus the buyer's wallet address.
 *
 * NOTE: this assumes the seller already called escrowOrder() on-chain with this exact
 * order data before the trade was matched off-chain. If escrow hasn't happened yet,
 * this call will revert with InsufficientEscrow.
 */
async function settleTradeOnChain({ sellOrder, buyerAddress }) {
  if (!tradeSettlementContract) {
    throw new Error("Blockchain bridge not initialized");
  }

  const order = {
    seller: sellOrder.sellerWalletAddress,
    amount: sellOrder.amount,
    price: sellOrder.price,
    nonce: sellOrder.nonce,
    deadline: sellOrder.deadline,
  };

  const tx = await tradeSettlementContract.settleTrade(order, buyerAddress);
  const receipt = await tx.wait();

  return {
    txHash: receipt.hash,
    blockNumber: receipt.blockNumber,
  };
}

module.exports = { initBridge, settleTradeOnChain };
# Smart Contract Gas Consumption Report

Measurements taken with Hardhat EVM compiler (Solidity 0.8.28 with 200 optimization runs).

## 1. Function Gas Breakdown

| Contract | Function Call | Gas Units Used | Cost @ 25 Gwei (POL) | Cost USD (@ $0.50/POL) |
|---|---|---|---|---|
| `EnergyToken.sol` | `approve()` | 46362 | ~0.0011 POL | ~$0.00055 |
| `EnergyToken.sol` | `transfer()` | 36961 | ~0.0013 POL | ~$0.00065 |
| `TradeSettlement.sol` | `escrowOrder()` | 122391 | ~0.0030 POL | ~$0.00150 |
| `TradeSettlement.sol` | `settleTrade()` | 94780 | ~0.0022 POL | ~$0.00110 |
| `TradeSettlement.sol` | `cancelOrder()` | 43572 | ~0.0016 POL | ~$0.00080 |

---

## 2. Key Gas Optimizations Applied
1. **Solidity 0.8 Custom Errors**: Replaced legacy `require("string message")` with custom errors (`error InsufficientEscrow()`, `error NonceAlreadyUsed()`, `error OrderExpired()`), saving ~50–100 gas per revert branch.
2. **EIP-712 Struct Hashing**: Verified locally via `_hashTypedDataV4` without writing intermediate order records to on-chain storage.
3. **Internal Storage Minimization**: Only the seller's active escrow balance (`escrows[orderHash]`) and nonce state (`usedNonces[seller][nonce]`) are written to storage slots, minimizing expensive `SSTORE` operations.

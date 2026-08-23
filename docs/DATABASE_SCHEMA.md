# P2P Energy Trading Platform — Database Schema (MongoDB)

## 1. Schema Overview

The database stores user profiles, active and historical orders, matched trades, and blockchain settlement transaction hashes.

---

## 2. Collections & Document Structures

### 2.1 `households`
Stores participating user/household metadata and cryptographic login nonces.
```json
{
  "_id": "ObjectId('66a01b2c3d4e5f6a7b8c9d0e')",
  "name": "Household-0x71c8",
  "walletAddress": "0x71c8401d2ffe41203a9859f77f5b2ce6dfd547a1",
  "nonce": "a4f9b8c7d6e5f4a3b2c1d0e9f8a7b6c5",
  "role": "household", // 'household' | 'admin'
  "createdAt": "2026-08-19T10:00:00.000Z",
  "updatedAt": "2026-08-19T10:05:00.000Z"
}
```
- **Indexes**:
  - `{ walletAddress: 1 }` (Unique)

---

### 2.2 `orders`
Stores buy and sell orders created off-chain with EIP-712 / EIP-191 signatures.
```json
{
  "_id": "ObjectId('66a02c3d4e5f6a7b8c9d0e1f')",
  "householdId": "ObjectId('66a01b2c3d4e5f6a7b8c9d0e')",
  "walletAddress": "0x71c8401d2ffe41203a9859f77f5b2ce6dfd547a1",
  "type": "sell", // 'buy' | 'sell'
  "amount": "250000000000000000000", // 250 kWh in wei
  "price": "7800000000000000000",   // Rs 7.80 in wei
  "status": "open", // 'open' | 'matched' | 'cancelled' | 'expired'
  "nonce": 1724068200000,
  "deadline": 1724071800,
  "signature": "0x3045022100...",
  "createdAt": "2026-08-19T10:05:00.000Z",
  "updatedAt": "2026-08-19T10:05:00.000Z"
}
```
- **Indexes**:
  - `{ status: 1, price: 1, createdAt: 1 }` (Composite index for matching engine queries)
  - `{ walletAddress: 1 }`

---

### 2.3 `trades`
Records paired buy and sell orders along with on-chain settlement transaction status.
```json
{
  "_id": "ObjectId('66a03d4e5f6a7b8c9d0e1f2a')",
  "buyOrderId": "ObjectId('66a02c3d4e5f6a7b8c9d0e1f')",
  "sellOrderId": "ObjectId('66a02c3d4e5f6a7b8c9d0e20')",
  "amount": "250000000000000000000",
  "price": "7800000000000000000",
  "status": "settled", // 'pending' | 'settled' | 'failed'
  "txHash": "0x9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e0f9a8b",
  "createdAt": "2026-08-19T10:06:00.000Z",
  "updatedAt": "2026-08-19T10:06:05.000Z"
}
```
- **Indexes**:
  - `{ status: 1, createdAt: -1 }`
  - `{ buyOrderId: 1 }`
  - `{ sellOrderId: 1 }`

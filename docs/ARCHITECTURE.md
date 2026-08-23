# P2P Energy Trading Platform — System Architecture

## 1. Executive Summary
The **P2P Decentralized Energy Trading Platform** is a full-stack Web3 application that enables households with distributed solar/renewable generation (prosumers) to trade surplus kilowatt-hours (kWh) directly with neighborhood consumers.

By combining an off-chain price-time FIFO matching engine with on-chain ERC-20 smart contract escrow on Polygon Amoy, the platform delivers zero-gas order creation with cryptographically guaranteed atomic settlement.

---

## 2. High-Level Architecture Diagram

```
+-------------------------------------------------------------+
|                      React + Vite UI                        |
|             (RainbowKit / Wagmi / Three.js 3D)              |
+------------------------------+------------------------------+
                               | REST / WebSocket (Socket.io)
+------------------------------v------------------------------+
|                       Express Backend                       |
|   • JWT Auth (EIP-191)       • Zod Route Validation         |
|   • Rate Limiting            • Swagger API (/api-docs)      |
+---------------+------------------------------+--------------+
                |                              |
+---------------v-------------+ +--------------v--------------+
|           MongoDB           | |          Socket.io          |
|    (Persistent Storage)     | |     Real-time Broadcast     |
+-----------------------------+ +-----------------------------+
                |
+---------------v-------------+
|       Matching Engine       |
|      (Price-Time FIFO)      |
+---------------+-------------+
                | EIP-712 Signed Orders
+---------------v-------------+
|      Blockchain Bridge      |
|         (ethers.js)         |
+---------------+-------------+
                | settleTrade()
+---------------v---------------------------------------------+
|                    Smart Contracts Layer                    |
|   • TradeSettlement.sol (Escrow, EIP-712, Nonces, Fees)     |
|   • EnergyToken.sol (ERC-20, Pausable)                      |
|                   (Polygon Amoy Testnet)                    |
+---------------+---------------------------------------------+
                | Events (TradeSettled, OrderEscrowed)
+---------------v-------------+
|    Event Listener Worker    |
|  (Syncs chain state -> DB)  |
+-----------------------------+
```

---

## 3. Core Subsystems

### 3.1 Smart Contract Layer (Solidity ^0.8.20)
Deployed on Polygon Amoy:
- **TradeSettlement.sol**:
  - **EIP-712 Structured Signatures**: Standard typed hashes over order structs `(seller, amount, price, nonce, deadline)`.
  - **On-Chain Escrow**: Seller tokens are locked upon order creation via `escrowOrder()`, eliminating counterparty risk and preventing double-listing.
  - **Atomic Settlement**: Role-gated `settleTrade()` executes energy credit transfers to buyer and platform treasury fee.
  - **Security Modifiers**: `ReentrancyGuard`, `Pausable`, `AccessControl` (`SETTLER_ROLE`, `DEFAULT_ADMIN_ROLE`), and replay-resistant nonce tracking (`usedNonces`).

- **EnergyToken.sol**:
  - ERC-20 token minted to prosumers for verified solar generation (1 EKT = 1 kWh equivalent).

### 3.2 Backend Service & Matching Engine
- **Auth Layer**: Cryptographic nonce challenge (EIP-191) verified with `ethers.verifyMessage`, issuing stateless 7-day JWTs.
- **Matching Engine**: Price-time priority matching engine that greedily pairs buy bids (>= ask) with sell asks.
- **Blockchain Bridge**: Asynchronous dispatcher invoking `TradeSettlement.settleTrade()` with automatic gas management.
- **Event Listener Worker**: Subscribes to Polygon Amoy RPC events (`TradeSettled`, `OrderEscrowed`, `OrderCancelled`) to keep MongoDB synchronized.
- **Socket.io Layer**: Live WebSocket push notifying frontend clients of orderbook changes and settlement completions.

### 3.3 Frontend Client
- **React 19 + TypeScript + Vite**: Responsive trading workstation interface.
- **RainbowKit & Wagmi v2**: Multi-wallet connector supporting MetaMask and WalletConnect.
- **3D Energy Grid**: Interactive WebGL digital twin rendering community microgrid nodes, active generation, and peer-to-peer transmission vectors using Three.js and React Three Fiber.

# ⚡ P2P Decentralized Energy Trading Platform

A production-grade, full-stack Web3 application that enables renewable energy prosumers and households to trade surplus kilowatt-hours (kWh) peer-to-peer using off-chain price-time matching and on-chain ERC-20 smart contract settlement on Polygon Amoy.

---

## 🌟 Key Features

- **EIP-712 Typed Structured Order Signatures**: Zero-gas off-chain order creation with human-readable wallet approval prompts.
- **Smart Contract Escrow (`TradeSettlement.sol`)**: Seller energy tokens are locked in escrow upon order submission to eliminate counterparty risk and prevent double-listing.
- **Atomic Settlement**: Multi-role settlement engine triggers trustless balance transfers and automatic treasury fee allocation.
- **Security Hardened**: Protected with `ReentrancyGuard`, `Pausable` emergency circuit-breaker, `AccessControl` roles, and cryptographic nonce tracking against replay attacks.
- **Real-Time WebSockets (Socket.io)**: Instant orderbook updates, trade notifications, and event broadcasts to connected browser sessions.
- **Smart Contract Event Listener Worker**: Synchronizes on-chain Polygon Amoy blockchain events with MongoDB persistent storage.
- **Interactive 3D Energy Grid**: WebGL 3D microgrid digital twin built with Three.js and React Three Fiber rendering real-time node generation and transmission flow vectors.
- **Swagger API Docs**: Full interactive OpenAPI 3.0 documentation available at `/api-docs`.

---

## 🏗️ Architecture

```
                    +---------------------------------------------+
                    |               React + Vite UI               |
                    |      (RainbowKit / Wagmi / Three.js 3D)     |
                    +----------------------+----------------------+
                                           | REST / Socket.io
                    +----------------------v----------------------+
                    |               Express Backend               |
                    |   • JWT Auth (EIP-191)  • Zod Validation    |
                    |   • Rate Limiting       • Swagger /api-docs |
                    +-----------+---------------------+-----------+
                                |                     |
             +------------------v---+             +---v------------------+
             |       MongoDB        |             |      Socket.io       |
             | (Persistent Storage) |             | Real-time Broadcast  |
             +----------------------+             +----------------------+
                                |
             +------------------v---+
             |   Matching Engine    |
             |  (Price-Time FIFO)   |
             +------------------+---+
                                | EIP-712 Signed Orders
             +------------------v---+
             |  Blockchain Bridge   |
             |     (ethers.js)      |
             +------------------+---+
                                | settleTrade()
             +------------------v---------------------------------+
             |             Smart Contracts Layer                  |
             |   • TradeSettlement.sol (Escrow, EIP-712, Nonces)  |
             |   • EnergyToken.sol (ERC-20, Pausable)             |
             |               (Polygon Amoy Testnet)               |
             +------------------+---------------------------------+
                                | Events (TradeSettled, OrderEscrowed)
             +------------------v---+
             | Event Listener Worker|
             | (Chain -> DB Sync)   |
             +----------------------+
```

---

## 📁 Repository Structure

```
energy-trading-platform/
├── contracts/               # Solidity Smart Contracts (Hardhat)
│   ├── contracts/
│   │   ├── EnergyToken.sol
│   │   └── TradeSettlement.sol
│   └── test/                # Hardhat Chai Unit Tests
├── backend/                 # Node.js / Express REST & WebSocket API
│   ├── src/
│   │   ├── config/          # DB, Env, Swagger OpenAPI Specs
│   │   ├── controllers/     # Auth & Order Controllers
│   │   ├── middleware/      # JWT, Zod Validation, Rate Limiting
│   │   ├── models/          # MongoDB Mongoose Models
│   │   ├── routes/          # API Route Definitions
│   │   ├── services/        # Matching Engine, Bridge, Socket.io
│   │   └── workers/         # Blockchain Event Listener Worker
│   └── tests/               # Jest & Supertest Integration Tests
├── frontend/                # React 19 + TypeScript + Vite UI
│   ├── src/
│   │   ├── components/      # UI & Three.js 3D Grid Visualizations
│   │   ├── config/          # Wagmi & RainbowKit Configurations
│   │   ├── hooks/           # useAuth, useEscrow, useOrders
│   │   └── views/           # Trading, Analytics, Wallet Views
├── docs/                    # Architecture & Viva Documentation
│   ├── ARCHITECTURE.md
│   ├── SEQUENCE_DIAGRAMS.md
│   ├── DATABASE_SCHEMA.md
│   └── VIVA_PREPARATION.md
└── docker-compose.yml       # Dockerized multi-container deployment
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- MongoDB (`mongodb://localhost:27017/energy-trading` or Docker)
- MetaMask or WalletConnect compatible Web3 wallet

### 1. Smart Contracts Setup & Tests
```bash
cd contracts
npm install
npx hardhat test
```

### 2. Backend Setup & Run
```bash
cd backend
npm install
npm test
npm run dev
```
> API docs will be available at: `http://localhost:5050/api-docs`

### 3. Frontend Setup & Run
```bash
cd frontend
npm install
npm run dev
```
> Open browser at: `http://localhost:5173`

---

## 🧪 Testing Suite

- **Smart Contracts**: 16 unit tests covering order escrow, settlement, nonces, emergency pause, fee deductions, and cancellations.
- **Backend API**: Jest + Supertest suites validating health checks, Zod validation, JWT authentication, and order routes.

---

## 📄 License
MIT License

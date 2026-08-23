# P2P Energy Trading Platform — Comprehensive Viva Guide

---

### 1. Architectural & Blockchain Fundamentals

**Q1: Why blockchain for P2P energy trading?**
*Answer:* Traditional electricity grid billing is centralized with opaque transmission and distribution tariffs. Blockchain provides a transparent, tamper-proof, peer-to-peer settlement network where renewable energy prosumers can sell surplus solar energy directly to neighboring households at lower rates than grid utilities while earning higher returns than feed-in tariffs.

**Q2: Why not store everything on-chain?**
*Answer:* On-chain state mutations incur transaction gas fees for every order placement, modification, and cancellation, and are limited by block confirmation latency. Placing orderbook operations off-chain achieves high throughput and zero transaction costs for market participants, reserving the blockchain strictly for final atomic settlement.

**Q3: Why off-chain matching and on-chain settlement?**
*Answer:* This hybrid DEX pattern (used by 0x, CoW Swap) combines the speed and flexibility of off-chain matching engines with the non-custodial security of smart contract settlement. Funds and energy credits move only when valid cryptographic signatures and escrow requirements are verified on-chain.

**Q4: Why Polygon Amoy testnet?**
*Answer:* Polygon Amoy provides fast ~2-second block finality, full EVM equivalence, negligible gas costs, and seamless compatibility with Ethereum developer tooling (Hardhat, ethers.js, viem, MetaMask).

**Q5: Why the ERC-20 token standard for energy?**
*Answer:* ERC-20 provides an open standard for fungible digital assets. 1 Energy Token (EKT) represents 1 kilowatt-hour (1 kWh) with 18 decimal places of divisibility, allowing micro-fractional energy unit trading and broad wallet interoperability.

**Q6: What is EIP-712 and why use it over personal_sign?**
*Answer:* EIP-712 enables **typed structured data hashing and signing**. Instead of showing users an unreadable hex string, wallets present structured fields (Seller, Amount, Price, Nonce, Deadline). Crucially, the domain separator binds the signature to a specific verifying contract address and Chain ID, preventing cross-chain and cross-contract replay attacks.

---

### 2. Cryptography & Security Hardening

**Q7: What is nonce protection and how does it prevent replay attacks?**
*Answer:* Every order has a unique integer nonce. The `TradeSettlement` contract maintains `mapping(address => mapping(uint256 => bool)) public usedNonces`. When an order is submitted to escrow or settled, its nonce is marked used. Any attempt to re-submit the same signature reverts with `NonceAlreadyUsed()`.

**Q8: Why is escrow necessary and how does it prevent double spending?**
*Answer:* Without escrow, a malicious seller with 100 kWh could sign multiple 100 kWh orders and sell them simultaneously to multiple buyers. Escrow locks the tokens inside the `TradeSettlement` contract upon order creation via `escrowOrder()`, guaranteeing that the seller cannot double-sell the same energy credits.

**Q9: What is ReentrancyGuard and where is it applied?**
*Answer:* Reentrancy occurs when an external contract call transfers execution control before internal state updates are finished. OpenZeppelin's `ReentrancyGuard` places a mutex lock on all balance-modifying functions (`escrowOrder`, `settleTrade`, `cancelOrder`) enforcing the Checks-Effects-Interactions pattern.

**Q10: Why use Pausable in smart contracts?**
*Answer:* The `Pausable` modifier serves as an emergency circuit breaker. If an anomaly or vulnerability is detected, the admin can call `pause()` to halt settlement operations instantly.

**Q11: Why AccessControl over basic Ownable?**
*Answer:* `AccessControl` allows granular Role-Based Access Control (RBAC). In our platform, only the backend settlement bridge has `SETTLER_ROLE` to execute `settleTrade()`, while the multi-sig administrative account holds `DEFAULT_ADMIN_ROLE` to configure protocol fees and pause the contracts.

**Q12: How are trading fees calculated and routed?**
*Answer:* The contract defines `feeBasisPoints` (e.g. 50 bps = 0.5%). During settlement, `fee = (amount * feeBps) / 10000`. The contract transfers `amount - fee` to the buyer and automatically routes `fee` to the platform treasury wallet.

---

### 3. Reliability, Fault Tolerance & Recovery

**Q13: What happens when an on-chain settlement transaction fails?**
*Answer:* Settlement execution is asynchronous with structured error logging. If an on-chain transaction reverts, the trade status is marked as `failed` in MongoDB without interrupting other operations or crashing the REST API.

**Q14: What happens if Polygon RPC is temporarily unavailable?**
*Answer:* The backend bridge and event listener worker employ exponential backoff retry algorithms with jitter, maintaining continuous off-chain orderbook services while reconnecting.

**Q15: What happens if MongoDB or Redis fails?**
*Answer:* The system implements a cache-aside architecture: if Redis is unavailable, the API transparently falls back to MongoDB. If MongoDB encounters a transient disconnection, Mongoose automatic reconnection handles recovery while health endpoints report degraded state.

**Q16: How does event synchronization work and how do you prevent duplicate events?**
*Answer:* The `eventListener.js` worker processes on-chain logs using a composite unique key: `txHash + '-' + logIndex`. Database transactions verify idempotency before creating records, preventing duplicate transaction logs or notifications.

---

### 4. Matching Engine & Order Book

**Q17: How does price-time priority matching work?**
*Answer:* The matching engine prioritizes the best price first (lowest ask for buyers, highest bid for sellers), and resolves equal-price orders by oldest creation timestamp (`createdAt` ascending FIFO).

**Q18: How are partial fills handled?**
*Answer:* When order quantities do not match exactly (e.g. 200 kWh buy vs 500 kWh sell), the engine matches `min(buy, sell) = 200 kWh`, creates a trade for 200 kWh, marks the buyer order `matched`, and reduces the seller order amount to 300 kWh, keeping it open in the orderbook.

**Q19: How do you prevent race conditions during concurrent matching?**
*Answer:* The matching engine uses an in-memory asynchronous mutex queue (`matchingQueue`) to serialize incoming order execution, eliminating race conditions during high-volume trading.

---

### 5. Domain & Physical Energy Verification

**Q20: How is physical electricity distinguished from the blockchain token?**
*Answer:* Physical electricity flows through physical wires according to Kirchhoff's laws. The blockchain token is a **digital energy credit** representing 1 kWh of verified clean energy injected into the distribution feeder.

**Q21: How do you verify that a solar panel physically generated the electricity?**
*Answer:* Through IoT Smart Meter Oracles. Hardware-secured smart meters with cryptographic chips sign kilowatt-hour generation readings directly at the inverter and transmit telemetry to the backend oracle to authorize token minting.

**Q22: How is carbon offset calculated?**
*Answer:* Using national grid emission factors (e.g. CEA benchmark of ~0.82 kg CO2 per thermal kWh): `Estimated CO2 Avoided (kg) = Traded Renewable Energy (kWh) * 0.82`.

---

### 6. Scalability, DevOps & Production Architecture

**Q23: How would this platform scale to thousands of prosumers?**
*Answer:*
1. **Appchain / L2 Rollup**: Deploy on a dedicated Polygon CDK Appchain or Arbitrum Orbit rollup for sub-second block times and near-zero gas costs.
2. **The Graph**: Offload historical event indexing to a decentralized subgraph network.
3. **Distributed Redis Clusters**: Shard the in-memory matching engine across geographic microgrid zones.

**Q24: What would you change before mainnet deployment?**
*Answer:* Implement UUPS upgradeable smart contracts, integrate Chainlink decentralized price oracles, undergo a full external security audit, and deploy a multi-signature treasury wallet (Gnosis Safe).

# Smart Contract Deployment & Network Configurations

---

## 1. Network Specifications (Polygon Amoy Testnet)

| Parameter | Value |
|---|---|
| **Network Name** | Polygon Amoy Testnet |
| **Chain ID** | `80002` (`0x13882`) |
| **Native Currency** | POL (Polygon Ecosystem Token) |
| **Official RPC URL** | `https://rpc-amoy.polygon.technology` |
| **Block Explorer** | [https://amoy.polygonscan.com](https://amoy.polygonscan.com) |
| **Faucet** | [https://faucet.polygon.technology](https://faucet.polygon.technology) |

---

## 2. Deployed Contracts Architecture

| Contract | Role / Purpose | Standard | Key Parameters |
|---|---|---|---|
| **`EnergyToken.sol`** | Clean energy credit token | ERC-20 | Name: `EnergyToken`, Symbol: `EKT`, Decimals: `18` (1 token = 1 kWh) |
| **`TradeSettlement.sol`** | Non-custodial escrow & settlement | EIP-712 / EIP-191 | Domain: `TradeSettlement` v1, Fee: `50` bps (0.5%), Settlement Role |

---

## 3. Deploying to Polygon Amoy

To deploy fresh instances of the contracts to the Polygon Amoy testnet:

` napx hardhat run scripts/deploy.js --network amoy `

---

## 4. Environment Wiring

After deployment, update the deployed addresses in:
1. `backend/.env` (`TRADE_SETTLEMENT_ADDRESS`, `ENERGY_TOKEN_ADDRESS`)
2. `frontend/.env` (`VITE_TRADE_SETTLEMENT_ADDRESS`, `VITE_ENERGY_TOKEN_ADDRESS`)

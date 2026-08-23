# P2P Energy Trading Platform — Sequence Diagrams

## 1. Wallet Authentication Flow (EIP-191)

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Frontend as React Client
    participant Wallet as MetaMask / WalletConnect
    participant Backend as Express API
    participant DB as MongoDB

    User->>Frontend: Connect Wallet
    Frontend->>Backend: POST /auth/nonce { walletAddress }
    Backend->>DB: Find or create Household record
    Backend-->>Frontend: { message: "Sign this message... Nonce: xyz" }
    Frontend->>Wallet: Request personal_sign(message)
    Wallet-->>User: Prompt Signature Popup
    User->>Wallet: Confirm Signature
    Wallet-->>Frontend: Return signature hex
    Frontend->>Backend: POST /auth/verify { walletAddress, signature }
    Backend->>Backend: ethers.verifyMessage(message, signature)
    Backend->>DB: Rotate household nonce
    Backend-->>Frontend: { token: "JWT...", household }
    Frontend->>Frontend: Store JWT in localStorage
```

---

## 2. Sell Order Creation & Smart Contract Escrow Flow (EIP-712)

```mermaid
sequenceDiagram
    autonumber
    actor Seller
    participant Frontend as React Client
    participant Contract as TradeSettlement.sol
    participant Token as EnergyToken.sol
    participant Backend as Express API
    participant Engine as Matching Engine

    Seller->>Frontend: Submit Sell Order (Amount: 250 kWh, Price: Rs 7.80)
    Frontend->>Token: Check allowance(seller, TradeSettlement)
    opt Allowance < Amount
        Frontend->>Token: approve(TradeSettlement, amount)
        Token-->>Frontend: Approval Confirmed
    end
    Frontend->>Frontend: Sign EIP-712 Order(seller, amount, price, nonce, deadline)
    Frontend->>Contract: escrowOrder(order, signature)
    Contract->>Contract: Verify EIP-712 signature & nonce
    Contract->>Token: safeTransferFrom(seller, address(this), amount)
    Contract-->>Frontend: Emit OrderEscrowed event
    Frontend->>Backend: POST /orders { type: "sell", amount, price, nonce, deadline, signature }
    Backend->>Backend: Validate payload with Zod
    Backend->>Engine: tryMatchOrder(order)
    Backend-->>Frontend: 201 Created { order, trade }
```

---

## 3. Order Matching & On-Chain Settlement Flow

```mermaid
sequenceDiagram
    autonumber
    actor Buyer
    participant Frontend as React Client
    participant Backend as Express API
    participant Engine as Matching Engine
    participant Bridge as Blockchain Bridge
    participant Contract as TradeSettlement.sol
    participant Worker as Event Listener Worker
    participant DB as MongoDB

    Buyer->>Frontend: Submit Buy Order (Amount: 250 kWh, Price: Rs 7.80)
    Frontend->>Backend: POST /orders { type: "buy", ... }
    Backend->>Engine: tryMatchOrder(buyOrder)
    Engine->>DB: Query candidates: oppositeType, status: open, price matching
    Engine->>DB: Update orders status -> "matched"
    Engine->>DB: Create Trade record (status: "pending")
    Engine->>Bridge: settleOnChainAsync(trade, sellOrder, buyOrder)
    Bridge->>Contract: settleTrade(sellOrderStruct, buyerAddress)
    Contract->>Contract: Verify escrowedAmount[orderHash] > 0
    Contract->>Contract: Transfer energy tokens to Buyer
    Contract->>Contract: Transfer fee to Treasury
    Contract-->>Bridge: Emit TradeSettled event
    Worker->>Contract: On-Chain Event Triggered (TradeSettled)
    Worker->>DB: Update Trade (status: "settled", txHash)
    Worker->>Frontend: Broadcast Socket.io "trade:settled"
```

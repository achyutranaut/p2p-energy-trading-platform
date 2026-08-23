const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("TradeSettlement", function () {
  let energyToken, tradeSettlement;
  let owner, seller, buyer, treasury;

  beforeEach(async function () {
    [owner, seller, buyer, treasury] = await ethers.getSigners();

    const EnergyToken = await ethers.getContractFactory("EnergyToken");
    energyToken = await EnergyToken.deploy();
    await energyToken.waitForDeployment();

    const TradeSettlement = await ethers.getContractFactory("TradeSettlement");
    tradeSettlement = await TradeSettlement.deploy(
      await energyToken.getAddress(),
      treasury.address,
      50 // 0.5% fee
    );
    await tradeSettlement.waitForDeployment();

    // Mint tokens to seller
    await energyToken.mint(seller.address, ethers.parseEther("1000"));
    // Seller approves TradeSettlement to pull tokens for escrow
    await energyToken.connect(seller).approve(
      await tradeSettlement.getAddress(),
      ethers.parseEther("1000")
    );
  });

  async function buildSignedOrder(amount, price, nonce, deadlineOffset = 3600) {
  const latestBlock = await ethers.provider.getBlock("latest");
  const deadline = latestBlock.timestamp + deadlineOffset;
  const order = {
    seller: seller.address,
    amount: ethers.parseEther(amount.toString()),
    price: ethers.parseEther(price.toString()),
    nonce,
    deadline,
  };

    const domain = {
      name: "TradeSettlement",
      version: "1",
      chainId: (await ethers.provider.getNetwork()).chainId,
      verifyingContract: await tradeSettlement.getAddress(),
    };

    const types = {
      Order: [
        { name: "seller", type: "address" },
        { name: "amount", type: "uint256" },
        { name: "price", type: "uint256" },
        { name: "nonce", type: "uint256" },
        { name: "deadline", type: "uint256" },
      ],
    };

    const signature = await seller.signTypedData(domain, types, order);
    return { order, signature };
  }

  it("escrows tokens on valid signed order", async function () {
    const { order, signature } = await buildSignedOrder(100, 10, 1);

    await expect(tradeSettlement.connect(seller).escrowOrder(order, signature))
      .to.emit(tradeSettlement, "OrderEscrowed");

    expect(await energyToken.balanceOf(await tradeSettlement.getAddress()))
      .to.equal(ethers.parseEther("100"));
  });

  it("rejects reused nonce", async function () {
    const { order, signature } = await buildSignedOrder(100, 10, 1);
    await tradeSettlement.connect(seller).escrowOrder(order, signature);

    await expect(
      tradeSettlement.connect(seller).escrowOrder(order, signature)
    ).to.be.revertedWithCustomError(tradeSettlement, "NonceAlreadyUsed");
  });

  it("rejects expired order", async function () {
    const { order, signature } = await buildSignedOrder(100, 10, 2, -10); // already expired

    await expect(
      tradeSettlement.connect(seller).escrowOrder(order, signature)
    ).to.be.revertedWithCustomError(tradeSettlement, "OrderExpired");
  });

  it("settles trade and pays fee to treasury", async function () {
    const { order, signature } = await buildSignedOrder(100, 10, 3);
    await tradeSettlement.connect(seller).escrowOrder(order, signature);

    await expect(
      tradeSettlement.connect(owner).settleTrade(order, buyer.address)
    ).to.emit(tradeSettlement, "TradeSettled");

    const fee = ethers.parseEther("100") * 50n / 10000n;
    expect(await energyToken.balanceOf(buyer.address)).to.equal(
      ethers.parseEther("100") - fee
    );
    expect(await energyToken.balanceOf(treasury.address)).to.equal(fee);
  });

  it("blocks settlement without SETTLER_ROLE", async function () {
    const { order, signature } = await buildSignedOrder(100, 10, 4);
    await tradeSettlement.connect(seller).escrowOrder(order, signature);

    await expect(
      tradeSettlement.connect(buyer).settleTrade(order, buyer.address)
    ).to.be.reverted;
  });

  it("lets seller cancel and reclaim escrow", async function () {
    const { order, signature } = await buildSignedOrder(100, 10, 5);
    await tradeSettlement.connect(seller).escrowOrder(order, signature);

    const balBefore = await energyToken.balanceOf(seller.address);
    await tradeSettlement.connect(seller).cancelOrder(order);
    const balAfter = await energyToken.balanceOf(seller.address);

    expect(balAfter - balBefore).to.equal(ethers.parseEther("100"));
  });

  it("blocks settlement when paused and allows after unpause", async function () {
    const { order, signature } = await buildSignedOrder(100, 10, 6);
    await tradeSettlement.connect(seller).escrowOrder(order, signature);
    await tradeSettlement.connect(owner).pause();

    await expect(
      tradeSettlement.connect(owner).settleTrade(order, buyer.address)
    ).to.be.reverted;

    await tradeSettlement.connect(owner).unpause();
    await expect(
      tradeSettlement.connect(owner).settleTrade(order, buyer.address)
    ).to.emit(tradeSettlement, "TradeSettled");
  });

  it("rejects signature signed by unauthorized wallet", async function () {
    const latestBlock = await ethers.provider.getBlock("latest");
    const order = {
      seller: seller.address,
      amount: ethers.parseEther("100"),
      price: ethers.parseEther("10"),
      nonce: 7,
      deadline: latestBlock.timestamp + 3600,
    };

    const domain = {
      name: "TradeSettlement",
      version: "1",
      chainId: (await ethers.provider.getNetwork()).chainId,
      verifyingContract: await tradeSettlement.getAddress(),
    };

    const types = {
      Order: [
        { name: "seller", type: "address" },
        { name: "amount", type: "uint256" },
        { name: "price", type: "uint256" },
        { name: "nonce", type: "uint256" },
        { name: "deadline", type: "uint256" },
      ],
    };

    // Buyer signs order claiming to be seller
    const fakeSignature = await buyer.signTypedData(domain, types, order);

    await expect(
      tradeSettlement.connect(seller).escrowOrder(order, fakeSignature)
    ).to.be.revertedWithCustomError(tradeSettlement, "InvalidSignature");
  });

  it("prevents double settlement", async function () {
    const { order, signature } = await buildSignedOrder(100, 10, 8);
    await tradeSettlement.connect(seller).escrowOrder(order, signature);

    await tradeSettlement.connect(owner).settleTrade(order, buyer.address);

    // Second settlement of same order must revert
    await expect(
      tradeSettlement.connect(owner).settleTrade(order, buyer.address)
    ).to.be.revertedWithCustomError(tradeSettlement, "InsufficientEscrow");
  });

  it("prevents double cancellation", async function () {
    const { order, signature } = await buildSignedOrder(100, 10, 9);
    await tradeSettlement.connect(seller).escrowOrder(order, signature);

    await tradeSettlement.connect(seller).cancelOrder(order);

    // Second cancellation must revert
    await expect(
      tradeSettlement.connect(seller).cancelOrder(order)
    ).to.be.revertedWithCustomError(tradeSettlement, "InsufficientEscrow");
  });

  it("prevents settlement after cancellation", async function () {
    const { order, signature } = await buildSignedOrder(100, 10, 10);
    await tradeSettlement.connect(seller).escrowOrder(order, signature);

    await tradeSettlement.connect(seller).cancelOrder(order);

    await expect(
      tradeSettlement.connect(owner).settleTrade(order, buyer.address)
    ).to.be.revertedWithCustomError(tradeSettlement, "InsufficientEscrow");
  });

  it("verifies exact token accounting invariant (Total = Buyer + Treasury)", async function () {
    const amount = ethers.parseEther("250");
    const { order, signature } = await buildSignedOrder(250, 8, 11);

    const initialContractBal = await energyToken.balanceOf(await tradeSettlement.getAddress());
    const initialBuyerBal = await energyToken.balanceOf(buyer.address);
    const initialTreasuryBal = await energyToken.balanceOf(treasury.address);

    await tradeSettlement.connect(seller).escrowOrder(order, signature);

    expect(await energyToken.balanceOf(await tradeSettlement.getAddress()))
      .to.equal(initialContractBal + amount);

    await tradeSettlement.connect(owner).settleTrade(order, buyer.address);

    const finalBuyerBal = await energyToken.balanceOf(buyer.address);
    const finalTreasuryBal = await energyToken.balanceOf(treasury.address);

    const buyerReceived = finalBuyerBal - initialBuyerBal;
    const treasuryFee = finalTreasuryBal - initialTreasuryBal;

    // Strict invariant check: buyerReceived + treasuryFee == amount
    expect(buyerReceived + treasuryFee).to.equal(amount);
  });
});
const { ethers } = require("ethers");

async function testAuth() {
  // Random test wallet — sirf testing ke liye, real funds nahi
  const wallet = ethers.Wallet.createRandom();
  const walletAddress = wallet.address;

  console.log("Test wallet address:", walletAddress);

  // Step 1: get nonce
  const nonceRes = await fetch("http://127.0.0.1:5050/auth/nonce", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ walletAddress }),
  });
  const { message } = await nonceRes.json();
  console.log("Message to sign:", message);

  // Step 2: sign it
  const signature = await wallet.signMessage(message);
  console.log("Signature:", signature);

  // Step 3: verify
  const verifyRes = await fetch("http://127.0.0.1:5050/auth/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ walletAddress, signature }),
  });
  const result = await verifyRes.json();
  console.log("Verify result:", result);
}

testAuth();
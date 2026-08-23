const jwt = require("jsonwebtoken");
const { ethers } = require("ethers");
const Household = require("../models/Household");
const config = require("../config/env");

// Step 1: frontend requests a nonce message to sign
async function getNonce(req, res) {
  const { walletAddress } = req.body;
  if (!walletAddress) {
    return res.status(400).json({ error: "walletAddress required" });
  }

  const address = walletAddress.toLowerCase();
  let household = await Household.findOne({ walletAddress: address });

  if (!household) {
    household = await Household.create({
      name: `Household-${address.slice(0, 6)}`,
      walletAddress: address,
    });
  }

  const message = `Sign this message to log in to Energy Trading Platform.\n\nNonce: ${household.nonce}`;
  res.json({ message });
}

// Step 2: frontend sends back the signed message
async function verifySignature(req, res) {
  const { walletAddress, signature } = req.body;
  if (!walletAddress || !signature) {
    return res.status(400).json({ error: "walletAddress and signature required" });
  }

  const address = walletAddress.toLowerCase();
  const household = await Household.findOne({ walletAddress: address });
  if (!household) {
    return res.status(404).json({ error: "Household not found" });
  }

  const message = `Sign this message to log in to Energy Trading Platform.\n\nNonce: ${household.nonce}`;

  let recoveredAddress;
  try {
    recoveredAddress = ethers.verifyMessage(message, signature);
  } catch (err) {
    return res.status(401).json({ error: "Invalid signature" });
  }

  if (recoveredAddress.toLowerCase() !== address) {
    return res.status(401).json({ error: "Signature does not match wallet" });
  }

  // rotate nonce so this signature can't be replayed
  household.nonce = require("crypto").randomBytes(16).toString("hex");
  await household.save();

  const token = jwt.sign(
    {
      householdId: household._id,
      walletAddress: household.walletAddress,
      role: household.role,
    },
    config.JWT_SECRET,
    { expiresIn: "7d" }
  );

  res.json({ token, household: { id: household._id, name: household.name, walletAddress: household.walletAddress } });
}

module.exports = { getNonce, verifySignature };
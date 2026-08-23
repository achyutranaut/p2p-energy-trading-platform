const { z } = require("zod");

const getNonceSchema = z.object({
  walletAddress: z.string().regex(/^0x[a-fA-F0-9]{40}$/, "Invalid Ethereum wallet address"),
});

const verifySignatureSchema = z.object({
  walletAddress: z.string().regex(/^0x[a-fA-F0-9]{40}$/, "Invalid Ethereum wallet address"),
  signature: z.string().min(1, "Signature is required"),
});

const createOrderSchema = z.object({
  type: z.enum(["buy", "sell"]),
  amount: z.string().regex(/^\d+$/, "amount must be a numeric string (wei)"),
  price: z.string().regex(/^\d+$/, "price must be a numeric string (wei)"),
  nonce: z.number().int().nonnegative(),
  deadline: z.number().int().positive(),
  signature: z.string().min(1, "Signature is required"),
});

module.exports = {
  getNonceSchema,
  verifySignatureSchema,
  createOrderSchema,
};
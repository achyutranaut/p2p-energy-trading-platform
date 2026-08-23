const { z } = require("zod");

const createOrderSchema = z.object({
  type: z.enum(["buy", "sell"]),
  amount: z.string().regex(/^\d+$/, "amount must be a numeric string (wei)"),
  price: z.string().regex(/^\d+$/, "price must be a numeric string (wei)"),
  nonce: z.number().int().nonnegative(),
  deadline: z.number().int().positive(),
  signature: z.string().min(1),
});

module.exports = { createOrderSchema };
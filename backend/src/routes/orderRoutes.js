const express = require("express");
const { createOrder, getOrders, cancelOrder } = require("../controllers/orderController");
const { requireAuth } = require("../middleware/auth");
const validate = require("../middleware/validate");
const { createOrderSchema } = require("../utils/validators");

const router = express.Router();

router.post("/", requireAuth, validate(createOrderSchema), createOrder);
router.get("/", getOrders);
router.delete("/:id", requireAuth, cancelOrder);

module.exports = router;
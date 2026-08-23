const express = require("express");
const { getNonce, verifySignature } = require("../controllers/authController");
const { requireAuth } = require("../middleware/auth");
const validate = require("../middleware/validate");
const { getNonceSchema, verifySignatureSchema } = require("../utils/validators");

const router = express.Router();

router.post("/nonce", validate(getNonceSchema), getNonce);
router.post("/verify", validate(verifySignatureSchema), verifySignature);

router.get("/me", requireAuth, (req, res) => {
  res.json({ user: req.user });
});

module.exports = router;
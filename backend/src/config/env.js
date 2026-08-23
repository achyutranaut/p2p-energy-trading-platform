require("dotenv").config();

const required = ["MONGO_URI", "JWT_SECRET"];
for (const key of required) {
  if (!process.env[key]) {
    console.warn(`Warning: ${key} not set in .env`);
  }
}

module.exports = {
  PORT: process.env.PORT || 5000,
  MONGO_URI: process.env.MONGO_URI || "mongodb://localhost:27017/energy-trading",
  JWT_SECRET: process.env.JWT_SECRET || "dev_secret_change_me",
  ENERGY_TOKEN_ADDRESS: process.env.ENERGY_TOKEN_ADDRESS,
  TRADE_SETTLEMENT_ADDRESS: process.env.TRADE_SETTLEMENT_ADDRESS,
  RPC_URL: process.env.AMOY_RPC_URL,
  SETTLER_PRIVATE_KEY: process.env.PRIVATE_KEY,
  FRONTEND_URL: process.env.FRONTEND_URL || "http://localhost:5173",
};
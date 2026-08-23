const http = require("http");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const connectDB = require("./config/db");
const config = require("./config/env");
const authRoutes = require("./routes/authRoutes");
const orderRoutes = require("./routes/orderRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");
const healthRoutes = require("./routes/healthRoutes");
const requestLogger = require("./middleware/requestLogger");
const { initBridge } = require("./services/blockchainBridge");
const { initSocket } = require("./services/socketService");
const { initRedis } = require("./services/redisService");
const { startEventListener } = require("./workers/eventListener");
const { startCronWorker } = require("./workers/cronWorker");
const { setupSwagger } = require("./config/swagger");

const app = express();
const server = http.createServer(app);

const allowedOrigins = ["http://localhost:5173", "http://localhost:5174", "http://127.0.0.1:5173", "http://127.0.0.1:5174"];

// Observability: Request Logger & Tracing
app.use(requestLogger);

// Security middleware
app.use(
  helmet({
    contentSecurityPolicy: false, // Allows Swagger UI to run cleanly in dev
  })
);

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  })
);

app.use(express.json());

// Rate limiting: max 200 requests per 15 minutes per IP
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests, please try again later." },
});

app.use("/auth", apiLimiter);
app.use("/orders", apiLimiter);

// Health check routes
app.use("/health", healthRoutes);

// Routes
app.use("/auth", authRoutes);
app.use("/orders", orderRoutes);
app.use("/analytics", analyticsRoutes);

// Swagger Documentation
setupSwagger(app);

// Socket.io Realtime Service
initSocket(server, allowedOrigins);

async function start() {
  await connectDB();
  initRedis();
  initBridge();
  startEventListener();
  startCronWorker();

  server.listen(config.PORT, () => {
    console.log(`Server running on port ${config.PORT}`);
    console.log(`API documentation available at http://localhost:${config.PORT}/api-docs`);
  });
}

start();

module.exports = { app, server };
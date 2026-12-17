const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const paymentRoutes = require("./routes/payment.routes");
const razorpayWebhook = require("./webhooks/razorpay.webhook");

const app = express();

app.use(helmet());

app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: true,
}));

// IMPORTANT:
// Webhook route must receive the raw request body.
// Register it before express.json().
app.post(
  "/api/webhooks/razorpay",
  express.raw({ type: "application/json" }),
  razorpayWebhook
);

app.use(express.json());

const paymentLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
});

app.use(
  "/api/payments",
  paymentLimiter,
  paymentRoutes
);

app.get("/", (req, res) => {
  res.json({ message: "Payment API running" });
});

module.exports = app;
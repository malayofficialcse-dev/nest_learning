const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");

const paymentRoutes = require("./routes/payment.routes");
const razorpayWebhook = require("./webhooks/razorpay.webhook");

const app = express();

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      ...helmet.contentSecurityPolicy.getDefaultDirectives(),
      "script-src": ["'self'", "https://checkout.razorpay.com"],
      "frame-src": ["'self'", "https://api.razorpay.com", "https://checkout.razorpay.com"],
      "connect-src": ["'self'", "https://api.razorpay.com"],
      "img-src": ["'self'", "data:", "https:"],
      "style-src": ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      "font-src": ["'self'", "https://fonts.gstatic.com"],
    },
  },
}));

app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5000",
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
app.use(express.static(require("path").join(__dirname, "../public")));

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
  res.sendFile(require("path").join(__dirname, "../public/index.html"));
});

app.get("/api/health", (req, res) => res.json({ success: true, message: "Payment API running" }));

app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ success: false, message: "Internal server error" });
});

module.exports = app;

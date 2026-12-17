const crypto = require("crypto");

const Order = require("../models/Order");
const Payment = require("../models/Payment");
const WebhookEvent = require("../models/WebhookEvent");

module.exports = async (req, res) => {
  try {
    const signature = req.headers["x-razorpay-signature"];
    if (!process.env.RAZORPAY_WEBHOOK_SECRET || !Buffer.isBuffer(req.body)) {
      return res.status(500).send("Webhook is not configured");
    }

    const expectedSignature = crypto
      .createHmac(
        "sha256",
        process.env.RAZORPAY_WEBHOOK_SECRET
      )
      .update(req.body)
      .digest("hex");

    const expected = Buffer.from(
      expectedSignature,
      "hex"
    );

    const received = Buffer.from(
      signature || "",
      "hex"
    );

    const valid =
      expected.length === received.length &&
      crypto.timingSafeEqual(expected, received);

    if (!valid) {
      return res.status(400).send("Invalid signature");
    }

    const eventId = req.headers["x-razorpay-event-id"];

    if (!eventId) {
      return res.status(400).send("Missing event ID");
    }

    const payload = JSON.parse(req.body.toString("utf8"));

    // Prevent duplicate webhook processing
    try {
      await WebhookEvent.create({
        eventId,
        event: payload.event,
        payload,
        status: "RECEIVED",
      });
    } catch (error) {
      if (error.code === 11000) {
        return res.status(200).send("Already received");
      }

      throw error;
    }

    if (payload.event === "payment.captured") {
      const entity = payload.payload.payment.entity;

      const order = await Order.findOne({
        razorpayOrderId: entity.order_id,
        amount: entity.amount,
        currency: entity.currency,
      });

      if (order) {
        await Payment.updateOne(
          { razorpayOrderId: entity.order_id },
          {
            $set: {
              razorpayPaymentId: entity.id,
              status: "CAPTURED",
              method: entity.method,
            },
          }
        );

        await Order.updateOne(
          {
            _id: order._id,
            status: { $ne: "PAID" },
          },
          {
            $set: { status: "PAID" },
          }
        );
      }
    }

    if (payload.event === "order.paid") {
      const entity = payload.payload.order.entity;
      const order = await Order.findOne({ razorpayOrderId: entity.id });
      if (order) {
        await Order.updateOne({ _id: order._id }, { $set: { status: "PAID" } });
      }
    }

    if (payload.event === "payment.failed") {
      const entity = payload.payload.payment.entity;

      await Payment.updateOne(
        {
          razorpayOrderId: entity.order_id,
          status: { $nin: ["CAPTURED", "REFUNDED"] },
        },
        {
          $set: {
            razorpayPaymentId: entity.id,
            status: "FAILED",
          },
        }
      );
      await Order.updateOne(
        { razorpayOrderId: entity.order_id, status: { $ne: "PAID" } },
        { $set: { status: "FAILED" } }
      );
    }

    await WebhookEvent.updateOne(
      { eventId },
      { $set: { status: "PROCESSED" } }
    );

    return res.status(200).send("Webhook processed");

  } catch (error) {
    console.error("Webhook error:", error);
    return res.status(500).send("Webhook processing failed");
  }
};

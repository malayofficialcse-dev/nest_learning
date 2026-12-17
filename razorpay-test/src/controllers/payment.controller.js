const crypto = require("crypto");

const Order = require("../models/Order");
const Payment = require("../models/Payment");

const { createPaymentOrder } = require(
  "../services/payment.service"
);

// CREATE ORDER
exports.createOrder = async (req, res) => {
  try {
    const { items } = req.body;

    const userId = req.user.id;

    const result = await createPaymentOrder(
      userId,
      items
    );

    res.status(201).json({
      success: true,
      message: "Payment order created",
      data: result,
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Unable to create payment order",
    });
  }
};

// VERIFY PAYMENT
exports.verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    const userId = req.user.id;

    // Find the order from our database
    const order = await Order.findOne({
      razorpayOrderId: razorpay_order_id,
      userId,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // Verify signature
    const generatedSignature = crypto
      .createHmac(
        "sha256",
        process.env.RAZORPAY_KEY_SECRET
      )
      .update(
        `${order.razorpayOrderId}|${razorpay_payment_id}`
      )
      .digest("hex");

    const signatureBuffer = Buffer.from(
      generatedSignature,
      "hex"
    );

    const receivedBuffer = Buffer.from(
      razorpay_signature || "",
      "hex"
    );

    const isValid =
      signatureBuffer.length === receivedBuffer.length &&
      crypto.timingSafeEqual(
        signatureBuffer,
        receivedBuffer
      );

    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment signature",
      });
    }

    // Fetch payment from Razorpay
    const payment = await require("../config/razorpay")
      .payments.fetch(razorpay_payment_id);

    // Check payment belongs to this order
    if (
      payment.order_id !== order.razorpayOrderId ||
      payment.amount !== order.amount ||
      payment.currency !== order.currency
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment details mismatch",
      });
    }

    // Only fulfill after capture
    if (payment.status !== "captured") {
      return res.status(409).json({
        success: false,
        message: "Payment is not captured yet",
        paymentStatus: payment.status,
      });
    }

    // Idempotent database updates
    await Payment.findOneAndUpdate(
      {
        razorpayOrderId: razorpay_order_id,
        status: { $ne: "CAPTURED" },
      },
      {
        $set: {
          razorpayPaymentId: razorpay_payment_id,
          status: "CAPTURED",
          method: payment.method,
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

    return res.status(200).json({
      success: true,
      message: "Payment verified successfully",
      orderId: order._id,
      paymentId: razorpay_payment_id,
      status: "PAID",
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Payment verification failed",
    });
  }
};
const razorpay = require("../config/razorpay");
const Order = require("../models/Order");
const Payment = require("../models/Payment");

const createPaymentOrder = async (userId, items = []) => {
    if (!Array.isArray(items)) throw new Error("Items must be an array");
    const amountInPaise = 100000; // Fixed ₹1,000 demo amount, expressed in paise.

    const order = await Order.create({
        userId,
        items,
        amount:amountInPaise,
        currency:"INR",
        status:"CREATED",
    });

    let razorpayOrder;
    try {
      razorpayOrder = await razorpay.orders.create({
        amount:amountInPaise,
        currency:"INR",
        receipt:order._id.toString(),
        notes:{
            internalOrderId: order._id.toString(),
        },
      });
    } catch (error) {
      await Order.deleteOne({ _id: order._id });
      throw error;
    }

    order.razorpayOrderId = razorpayOrder.id;
    order.status="PENDING";
    await order.save();

  await Payment.create({
    orderId: order._id,
    razorpayOrderId: razorpayOrder.id,
    amount: amountInPaise,
    currency: "INR",
    status: "CREATED",
  });

  // Send only the public key to the browser. Never send the key secret.
  return {
    internalOrderId: order._id,
    razorpayOrderId: razorpayOrder.id,
    amount: razorpayOrder.amount,
    currency: razorpayOrder.currency,
    key: process.env.RAZORPAY_KEY_ID,
  };
};


module.exports = {createPaymentOrder};

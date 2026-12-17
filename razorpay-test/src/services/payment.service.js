const razorpay = require("../config/razorpay");
const Order = require("../models/Order");
const Payment = require("../models/Payment");

const createPaymentOrder = async(userId,items) => {
    const amountInRupees = 1000;
    const amountInPaise = amountInRupees * 100;

    const order = await Order.create({
        userId,
        items,
        amount:amountInPaise,
        currency:"INR",
        status:"CREATED",
    });

    const razorpayOrder = await razorpay.orders.create({
        amount:amountInPaise,
        currency:"INR",
        receipt:order._id.toString(),
        notes:{
            internalOrderId: order._id.toString(),
        },
    });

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

  // Step 5: Return checkout information
  return {
    internalOrderId: order._id,
    razorpayOrderId: razorpayOrder.id,
    amount: razorpayOrder.amount,
    currency: razorpayOrder.currency,
    key: process.env.RAZORPAY_KEY_ID,
  };
};


module.exports = {createPaymentOrder};
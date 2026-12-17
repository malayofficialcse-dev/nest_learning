const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    items: [
      {
        productId: mongoose.Schema.Types.ObjectId,
        quantity: Number,
      },
    ],

    amount: {
      type: Number,
      required: true,
    },

    currency: {
      type: String,
      default: "INR",
    },

    razorpayOrderId: {
      type: String,
      unique: true,
      sparse: true,
    },

    status: {
      type: String,
      enum: [
        "CREATED",
        "PENDING",
        "PAID",
        "FAILED",
        "CANCELLED",
      ],
      default: "CREATED",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);
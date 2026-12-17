const mongoose = require("mongoose");

const webhookSchema = new mongoose.Schema(
    {
        eventId:{
            type:String,
            require:true,
            unique:true,
        },

        event:string,
        status: {
      type: String,
      enum: ["RECEIVED", "PROCESSED", "FAILED"],
      default: "RECEIVED",
    },

    payload: mongoose.Schema.Types.Mixed,
  },
  { timestamps: true }
);

module.exports = mongoose.model(
  "WebhookEvent",
  webhookSchema
);
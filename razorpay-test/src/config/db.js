const mongoose = require("mongoose");

const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error("MONGO_URI is missing. Set it to your hosted MongoDB connection string in Render Environment.");
  }

  if (process.env.NODE_ENV === "production" && /localhost|127\.0\.0\.1/.test(mongoUri)) {
    throw new Error("MONGO_URI points to localhost. Render needs a reachable hosted MongoDB URI, such as your MongoDB Atlas connection string.");
  }

  await mongoose.connect(mongoUri);
  console.log("MongoDB connected successfully");
};

module.exports = connectDB;

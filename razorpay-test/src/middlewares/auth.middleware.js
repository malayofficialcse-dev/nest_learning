const User = require("../models/User");

// Learning demo only: stand in for your real login middleware.
module.exports = async (req, res, next) => {
  try {
    const user = await User.findOneAndUpdate(
      { email: "demo@razorpay.test" },
      { $setOnInsert: { name: "Razorpay Demo", email: "demo@razorpay.test" } },
      { new: true, upsert: true }
    );
    req.user = { id: user._id.toString() };
    next();
  } catch (error) {
    next(error);
  }
};

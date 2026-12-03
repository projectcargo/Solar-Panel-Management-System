const express = require("express");
const User = require("../models/User");
const { protect, adminOnly } = require("../middleware/auth");

const router = express.Router();

// Admin: list customers (used in dropdowns)
router.get("/customers", protect, adminOnly, async (req, res) => {
  try {
    const users = await User.find({ role: "customer" })
      .select("name email")
      .sort({ name: 1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
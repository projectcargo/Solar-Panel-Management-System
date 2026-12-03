const express = require("express");
const Product = require("../models/Product");
const { protect, adminOnly } = require("../middleware/auth");

const router = express.Router();
router.use(protect);

// VIEW ALL (admin and customers)
router.get("/", async (req, res) => {
  try {
    res.json(await Product.find().sort({ createdAt: -1 }).lean());
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ADD (admin)
router.post("/", adminOnly, async (req, res) => {
  try {
    const { name, capacity, price } = req.body;
    res.status(201).json(await Product.create({ name, capacity, price }));
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// EDIT (admin)
router.put("/:id", adminOnly, async (req, res) => {
  try {
    const { name, capacity, price } = req.body;
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { name, capacity, price },
      { new: true, runValidators: true }
    );
    if (!product) return res.status(404).json({ message: "Panel not found" });
    res.json(product);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE (admin)
router.delete("/:id", adminOnly, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: "Panel not found" });
    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(400).json({ message: "Invalid ID" });
  }
});

module.exports = router;
const express = require("express");
const Booking = require("../models/Booking");
const Product = require("../models/Product");
const Panel = require("../models/Panel");
const Bill = require("../models/Bill");
const { protect, adminOnly } = require("../middleware/auth");

const router = express.Router();
router.use(protect);

const GST_PERCENT = 12;

// LIST (admin: all, customer: own)
router.get("/", async (req, res) => {
  try {
    const filter = req.user.role === "admin" ? {} : { user: req.user._id };
    const bookings = await Booking.find(filter).sort({ createdAt: -1 }).lean();
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// CUSTOMER: book a panel
router.post("/", async (req, res) => {
  try {
    if (req.user.role === "admin") {
      return res.status(403).json({ message: "Only customers can book" });
    }

    const product = await Product.findById(req.body.productId);
    if (!product) {
      return res.status(404).json({ message: "Panel not found" });
    }

    const already = await Booking.findOne({
      user: req.user._id,
      product: product._id,
      status: "pending",
    });
    if (already) {
      return res
        .status(400)
        .json({ message: "You already have a pending request for this panel" });
    }

    const booking = await Booking.create({
      user: req.user._id,
      customerName: req.user.name,
      product: product._id,
      productName: product.name,
      capacity: product.capacity,
      price: product.price,
    });
    res.status(201).json(booking);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// ADMIN: approve -> creates Panel record + Bill
router.put("/:id/approve", adminOnly, async (req, res) => {
  try {
    const booking = await Booking.findOneAndUpdate(
      { _id: req.params.id, status: "pending" },
      { status: "approved" },
      { new: true }
    );
    if (!booking) {
      return res
        .status(400)
        .json({ message: "Booking not found or already processed" });
    }

    try {
      const panel = await Panel.create({
        customerName: booking.customerName,
        owner: booking.user,
        panelCapacity: booking.capacity,
        price: booking.price,
        status: "Pending",
      });

      const amount = booking.price;
      const gstAmount = Math.round(amount * GST_PERCENT) / 100;

      const bill = await Bill.create({
        billNo: `BILL-${Date.now()}`,
        panel: panel._id,
        owner: booking.user,
        customerName: booking.customerName,
        description: `${booking.productName} (${booking.capacity} kW) installation`,
        amount,
        gstPercent: GST_PERCENT,
        gstAmount,
        total: amount + gstAmount,
        dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      });

      booking.panel = panel._id;
      booking.bill = bill._id;
      await booking.save();

      res.json({ booking, panel, bill });
    } catch (err) {
      // roll back so the admin can try again
      await Booking.findByIdAndUpdate(booking._id, { status: "pending" });
      res.status(400).json({ message: err.message });
    }
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// ADMIN: reject
router.put("/:id/reject", adminOnly, async (req, res) => {
  try {
    const booking = await Booking.findOneAndUpdate(
      { _id: req.params.id, status: "pending" },
      { status: "rejected" },
      { new: true }
    );
    if (!booking) {
      return res
        .status(400)
        .json({ message: "Booking not found or already processed" });
    }
    res.json(booking);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
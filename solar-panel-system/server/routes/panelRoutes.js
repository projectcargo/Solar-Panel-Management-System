const express = require("express");
const Panel = require("../models/Panel");
const Bill = require("../models/Bill");
const { protect, adminOnly } = require("../middleware/auth");

const router = express.Router();
router.use(protect);

const RATE_PER_KW = 50000; // keep the same as BookPanel.jsx
const ADVANCE_PERCENT = 10;
const METHODS = ["UPI", "Card", "Net Banking", "Cash on Installation"];

const FIELDS = [
  "customerName",
  "owner",
  "panelCapacity",
  "price",
  "phone",
  "address",
  "installDate",
  "paymentMethod",
  "advanceAmount",
  "status",
];

const pick = (body) => {
  const data = {};
  FIELDS.forEach((f) => {
    if (body[f] !== undefined) data[f] = body[f];
  });
  if (data.owner === "") data.owner = null;
  if (data.installDate === "") data.installDate = null;
  return data;
};

// BOOK SOLAR (customer creates a request)
router.post("/book", async (req, res) => {
  try {
    if (req.user.role === "admin")
      return res.status(403).json({ message: "Admins add panels from the Add Panel page" });

    const { panelCapacity, phone, address, installDate, paymentMethod } = req.body;
    if (!panelCapacity || !phone || !address)
      return res.status(400).json({ message: "Capacity, phone and address are required" });

    const capacity = Number(panelCapacity);
    if (!(capacity > 0))
      return res.status(400).json({ message: "Invalid capacity" });

    // price is calculated on the server, never trusted from the browser
    const price = Math.round(capacity * RATE_PER_KW);
    const advanceAmount = Math.round((price * ADVANCE_PERCENT) / 100);

    const panel = await Panel.create({
      customerName: req.user.name,
      owner: req.user._id,
      panelCapacity: capacity,
      price, // estimated, admin can change it while reviewing
      phone,
      address,
      installDate: installDate || null,
      paymentMethod: METHODS.includes(paymentMethod) ? paymentMethod : "",
      advanceAmount,
      status: "Requested",
    });
    res.status(201).json(panel);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// CANCEL OWN REQUEST (customer, only while status is Requested)
router.delete("/:id/cancel", async (req, res) => {
  try {
    const panel = await Panel.findById(req.params.id);
    if (!panel) return res.status(404).json({ message: "Record not found" });

    if (String(panel.owner) !== String(req.user._id))
      return res.status(403).json({ message: "Access denied" });

    if (panel.status !== "Requested")
      return res.status(400).json({ message: "Only new requests can be cancelled" });

    await panel.deleteOne();
    res.json({ message: "Request cancelled" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// VIEW ALL (admin: all, customer: only own)
router.get("/", async (req, res) => {
  try {
    const filter = req.user.role === "admin" ? {} : { owner: req.user._id };
    const panels = await Panel.find(filter)
      .populate("owner", "name email")
      .sort({ createdAt: -1 })
      .lean();
    res.json(panels);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// VIEW ONE
router.get("/:id", async (req, res) => {
  try {
    const panel = await Panel.findById(req.params.id).populate(
      "owner",
      "name email"
    );
    if (!panel) return res.status(404).json({ message: "Record not found" });

    if (
      req.user.role !== "admin" &&
      String(panel.owner?._id) !== String(req.user._id)
    )
      return res.status(403).json({ message: "Access denied" });

    res.json(panel);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// INSERT (admin)
router.post("/", adminOnly, async (req, res) => {
  try {
    const panel = await Panel.create(pick(req.body));
    res.status(201).json(panel);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// UPDATE (admin)
router.put("/:id", adminOnly, async (req, res) => {
  try {
    const panel = await Panel.findByIdAndUpdate(req.params.id, pick(req.body), {
      new: true,
      runValidators: true,
    });
    if (!panel) return res.status(404).json({ message: "Record not found" });
    res.json(panel);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE (admin), also removes its bills
router.delete("/:id", adminOnly, async (req, res) => {
  try {
    const panel = await Panel.findByIdAndDelete(req.params.id);
    if (!panel) return res.status(404).json({ message: "Record not found" });
    await Bill.deleteMany({ panel: panel._id });
    res.json({ message: "Record deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
const express = require("express");
const Bill = require("../models/Bill");
const Panel = require("../models/Panel");
const { protect, adminOnly } = require("../middleware/auth");

const router = express.Router();
router.use(protect);

// VIEW ALL BILLS (admin: all, customer: own)
router.get("/", async (req, res) => {
  try {
    const filter = req.user.role === "admin" ? {} : { owner: req.user._id };
    const bills = await Bill.find(filter)
      .populate("panel", "panelCapacity address")
      .sort({ createdAt: -1 })
      .lean();
    res.json(bills);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// VIEW ONE BILL
router.get("/:id", async (req, res) => {
  try {
    const bill = await Bill.findById(req.params.id).populate(
      "panel",
      "panelCapacity address phone"
    );
    if (!bill) return res.status(404).json({ message: "Bill not found" });

    if (
      req.user.role !== "admin" &&
      String(bill.owner) !== String(req.user._id)
    )
      return res.status(403).json({ message: "Access denied" });

    res.json(bill);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// CREATE BILL (admin)
router.post("/", adminOnly, async (req, res) => {
  try {
    const { panel: panelId, gstPercent = 12, dueDate, description } = req.body;

    const panel = await Panel.findById(panelId);
    if (!panel) return res.status(404).json({ message: "Panel not found" });

    const amount = panel.price;
    const gst = Number(gstPercent) || 0;
    const gstAmount = Math.round(amount * gst) / 100;
    const total = amount + gstAmount;

    const bill = await Bill.create({
      billNo: `BILL-${Date.now()}`,
      panel: panel._id,
      owner: panel.owner,
      customerName: panel.customerName,
      description: description || "Solar panel installation",
      amount,
      gstPercent: gst,
      gstAmount,
      total,
      dueDate: dueDate || undefined,
    });
    res.status(201).json(bill);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// MARK PAID / UNPAID (admin)
router.patch("/:id/status", adminOnly, async (req, res) => {
  try {
    const { status } = req.body;
    if (!["Paid", "Unpaid"].includes(status))
      return res.status(400).json({ message: "Invalid status" });

    const bill = await Bill.findByIdAndUpdate(
      req.params.id,
      { status, paidAt: status === "Paid" ? new Date() : null },
      { new: true }
    );
    if (!bill) return res.status(404).json({ message: "Bill not found" });

    // payment complete -> panel becomes Installed
    if (status === "Paid") {
      const panel = await Panel.findById(bill.panel);
      if (panel && ["Requested", "Pending"].includes(panel.status)) {
        panel.status = "Installed";
        if (!panel.installDate) panel.installDate = new Date();
        await panel.save();
      }
    }

    res.json(bill);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE BILL (admin)
router.delete("/:id", adminOnly, async (req, res) => {
  try {
    const bill = await Bill.findByIdAndDelete(req.params.id);
    if (!bill) return res.status(404).json({ message: "Bill not found" });
    res.json({ message: "Bill deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;  
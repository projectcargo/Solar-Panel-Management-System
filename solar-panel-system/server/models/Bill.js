const mongoose = require("mongoose");

const billSchema = new mongoose.Schema(
  {
    billNo: { type: String, unique: true },
    panel: { type: mongoose.Schema.Types.ObjectId, ref: "Panel", required: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    customerName: { type: String, required: true },
    description: { type: String, default: "Solar panel installation" },
    amount: { type: Number, required: true },
    gstPercent: { type: Number, default: 12 },
    gstAmount: { type: Number, required: true },
    total: { type: Number, required: true },
    dueDate: { type: Date },
    status: { type: String, enum: ["Unpaid", "Paid"], default: "Unpaid" },
    paidAt: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Bill", billSchema);
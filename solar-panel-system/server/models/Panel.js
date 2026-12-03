const mongoose = require("mongoose");

const panelSchema = new mongoose.Schema(
  {
    customerName: {
      type: String,
      required: [true, "Customer name is required"],
      trim: true,
    },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    panelCapacity: {
      type: Number,
      required: [true, "Panel capacity is required"],
      min: [0.1, "Capacity must be greater than 0"],
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price cannot be negative"],
    },
    phone: { type: String, trim: true, default: "" },
    address: { type: String, trim: true, default: "" },
    installDate: { type: Date, default: null },
    paymentMethod: {
      type: String,
      enum: ["UPI", "Card", "Net Banking", "Cash on Installation", ""],
      default: "",
    },
    advanceAmount: { type: Number, default: 0, min: 0 },
    status: {
      type: String,
      enum: ["Requested", "Pending", "Installed", "Maintenance"],
      default: "Pending",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Panel", panelSchema);
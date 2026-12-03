const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const helmet = require("helmet");
const compression = require("compression");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const panelRoutes = require("./routes/panelRoutes");
const billRoutes = require("./routes/billRoutes");
const productRoutes = require("./routes/products"); // NEW
const bookingRoutes = require("./routes/bookings");

const app = express();

app.use(helmet());
app.use(compression());
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "1mb" }));

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/panels", panelRoutes);
app.use("/api/bills", billRoutes);
app.use("/api/products", productRoutes); // NEW
app.use("/api/bookings", bookingRoutes);

app.get("/", (req, res) => res.send("Solar Panel API is running"));

app.use((req, res) => res.status(404).json({ message: "Route not found" }));

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(process.env.PORT || 5000, () =>
      console.log(`Server running on http://localhost:${process.env.PORT || 5000}`)
    );
  })
  .catch((err) => console.error("MongoDB connection error:", err.message));
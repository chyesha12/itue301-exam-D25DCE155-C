
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");
const requestLogger = require("./middleware/requestLogger");
const authRoutes = require("./routes/authRoutes");
const hubRoutes = require("./routes/hubRoutes");
const parcelRoutes = require("./routes/parcelRoutes");

require("./listeners/notificationListener");
const app = express();

// Middleware
app.use(cors());
app.use(requestLogger);
app.use(express.json());

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/hubs", hubRoutes);
console.log("HUB ROUTE REGISTERED");
app.use("/api/v1/parcels", parcelRoutes);

// Test route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "SwiftParcel API is running!"
  });
});

// Connect database and start server
const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`SwiftParcel server running on port ${PORT}`);
  });
});

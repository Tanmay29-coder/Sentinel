
const express = require("express");
const healthRoutes = require("./routes/health.routes");

const app = express();

// Parse incoming JSON request bodies
app.use(express.json());

// Register health-check routes
app.use("/api", healthRoutes);

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found"
  });
});

module.exports = app;

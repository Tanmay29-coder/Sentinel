
const express = require("express");
const healthRoutes = require("./routes/health.routes");
const monitorRoutes = require("./routes/monitor.routes");
const pcRoutes = require("./routes/pc.routes");
const incidentRoutes = require("./routes/incident.routes");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api", healthRoutes);
app.use("/api/monitors", monitorRoutes);
app.use("/api/pcs", pcRoutes);
app.use("/api/incidents", incidentRoutes);

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found"
  });
});

module.exports = app;

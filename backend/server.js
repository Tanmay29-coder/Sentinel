
require("dotenv").config();

const app = require("./src/app");
const connectDB = require("./src/config/database");

// Import PC monitoring service
const startPCMonitoring = require(
  "./src/services/pc-monitoring.service"
);

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    // Connect to MongoDB
    await connectDB();

    // Start automatic PC online/offline detection
    startPCMonitoring();

    // Start Express backend
    app.listen(PORT, () => {
      console.log(
        `Sentinel backend running on http://localhost:${PORT}`
      );
    });

  } catch (error) {
    console.error("Failed to start Sentinel backend:", error.message);
    process.exit(1);
  }
}

startServer();

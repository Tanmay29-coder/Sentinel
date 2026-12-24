
const PC = require("../models/pc.model");
const Incident = require("../models/incident.model");

// Mark PC offline if no metrics arrive for 60 seconds
const OFFLINE_THRESHOLD = 60 * 1000;

const startPCMonitoring = () => {
  console.log("Sentinel PC monitoring service started!");

  // Check PC status every 10 seconds
  setInterval(async () => {
    try {
      const offlineTime = new Date(
        Date.now() - OFFLINE_THRESHOLD
      );

      // Find PCs that have stopped sending metrics
      const offlinePCs = await PC.find({
        isActive: true,
        status: "online",
        lastSeen: { $lt: offlineTime }
      });

      for (const pc of offlinePCs) {

        // Mark PC as offline
        pc.status = "offline";
        await pc.save();

        console.log(`${pc.name} marked offline`);

        // Check whether an open incident already exists
        const existingIncident = await Incident.findOne({
          pc: pc._id,
          type: "pc",
          status: "open"
        });

        // Create an incident only if one doesn't exist
        if (!existingIncident) {
          await Incident.create({
            title: `${pc.name} is Offline`,
            description: `PC ${pc.name} stopped sending monitoring metrics.`,
            type: "pc",
            severity: "high",
            status: "open",
            pc: pc._id,
            startedAt: new Date()
          });

          console.log(
            `Incident created for ${pc.name}`
          );
        }
      }

    } catch (error) {
      console.error(
        "PC monitoring error:",
        error.message
      );
    }
  }, 10000);
};

module.exports = startPCMonitoring;

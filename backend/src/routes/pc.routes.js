
const express = require("express");
const mongoose = require("mongoose");

const PC = require("../models/pc.model");
const PCMetric = require("../models/pc-metric.model");
const Incident = require("../models/incident.model");
const router = express.Router();

// Register a PC
router.post("/register", async (req, res) => {
  try {
    const { name, hostname, operatingSystem } = req.body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof hostname !== "string" ||
      !hostname.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "PC name and hostname are required"
      });
    }

    const existingPC = await PC.findOne({
      hostname: hostname.trim()
    });

    if (existingPC) {
      return res.status(409).json({
        success: false,
        message: "A PC with this hostname is already registered"
      });
    }

    const pc = await PC.create({
      name: name.trim(),
      hostname: hostname.trim(),
      operatingSystem: operatingSystem || "Windows"
    });

    return res.status(201).json({
      success: true,
      message: "PC registered successfully",
      data: pc
    });
  } catch (error) {
    console.error("PC registration error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to register PC"
    });
  }
});

// Get all registered PCs
router.get("/", async (req, res) => {
  try {
    const pcs = await PC.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: pcs.length,
      data: pcs
    });
  } catch (error) {
    console.error("Fetch PCs error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch PCs"
    });
  }
});

// Get one PC and its latest metric reading
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid PC ID"
      });
    }

    const pc = await PC.findById(id);

    if (!pc) {
      return res.status(404).json({
        success: false,
        message: "PC not found"
      });
    }

    const latestMetric = await PCMetric.findOne({
      pc: pc._id
    }).sort({ recordedAt: -1 });

    return res.status(200).json({
      success: true,
      data: {
        pc,
        latestMetric
      }
    });
  } catch (error) {
    console.error("Fetch PC details error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch PC details"
    });
  }
});

// Get metric history for a PC
router.get("/:id/metrics", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid PC ID"
      });
    }

    const pc = await PC.findById(id);

    if (!pc) {
      return res.status(404).json({
        success: false,
        message: "PC not found"
      });
    }

    const metrics = await PCMetric.find({
      pc: pc._id
    })
      .sort({ recordedAt: -1 })
      .limit(100);

    return res.status(200).json({
      success: true,
      count: metrics.length,
      data: metrics
    });
  } catch (error) {
    console.error("Fetch PC metrics error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch PC metrics"
    });
  }
});


// Receive and save PC metrics from the agent
router.post("/:id/metrics", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid PC ID"
      });
    }

    const pc = await PC.findById(id);

    if (!pc || !pc.isActive) {
      return res.status(404).json({
        success: false,
        message: "PC not found or inactive"
      });
    }

    const {
      cpuUsage,
      ramUsage,
      ramTotal,
      ramUsed,
      disks
    } = req.body;

    if (
      !Number.isFinite(cpuUsage) ||
      cpuUsage < 0 || cpuUsage > 100 ||
      !Number.isFinite(ramUsage) ||
      ramUsage < 0 || ramUsage > 100 ||
      !Number.isFinite(ramTotal) || ramTotal < 0 ||
      !Number.isFinite(ramUsed) || ramUsed < 0 ||
      !Array.isArray(disks)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid PC metrics"
      });
    }

    const metric = await PCMetric.create({
      pc: pc._id,
      cpuUsage,
      ramUsage,
      ramTotal,
      ramUsed,
      disks
    });

    pc.status = "online";
    pc.lastSeen = new Date();
    await pc.save();
    // Check for an open incident belonging to this PC
const existingIncident = await Incident.findOne({
  pc: pc._id,
  type: "pc",
  status: "open"
});

// Resolve the incident if one exists
if (existingIncident) {
  existingIncident.status = "resolved";
  existingIncident.resolvedAt = new Date();

  await existingIncident.save();

  console.log(`Incident resolved for ${pc.name}`);
}

    return res.status(201).json({
      success: true,
      message: "PC metrics received successfully",
      data: metric
    });

  } catch (error) {
    console.error("Save PC metrics error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to save PC metrics"
    });
  }
});

module.exports = router;

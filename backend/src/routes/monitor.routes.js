
const express = require("express");
const mongoose = require("mongoose");

const Monitor = require("../models/monitor.model");
const CheckResult = require("../models/check-result.model");
const checkWebsite = require("../services/monitor-check.service");

const router = express.Router();

// Create a new monitor
router.post("/", async (req, res) => {
  try {
    const { name, url, checkInterval, failureThreshold } = req.body;

    const monitor = await Monitor.create({
      name,
      url,
      checkInterval,
      failureThreshold
    });

    return res.status(201).json({
      success: true,
      message: "Monitor created successfully",
      data: monitor
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    console.error("Create monitor error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to create monitor"
    });
  }
});

// Get all monitors
router.get("/", async (req, res) => {
  try {
    const monitors = await Monitor.find().sort({
      createdAt: -1
    });

    return res.status(200).json({
      success: true,
      count: monitors.length,
      data: monitors
    });
  } catch (error) {
    console.error("Fetch monitors error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch monitors"
    });
  }
});

// Manually check a saved website
router.post("/:id/check", async (req, res) => {
  try {
    const { id } = req.params;

    // Validate the MongoDB ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid monitor ID"
      });
    }

    // Find the saved monitor
    const monitor = await Monitor.findById(id);

    if (!monitor) {
      return res.status(404).json({
        success: false,
        message: "Monitor not found"
      });
    }

    // Run the website checker
    const result = await checkWebsite(monitor.url);

    // Save the check result in MongoDB
    const checkResult = await CheckResult.create({
      monitor: monitor._id,
      success: result.success,
      statusCode: result.statusCode,
      responseTime: result.responseTime,
      error: result.error || null,
      checkedAt: result.checkedAt
    });

    // Update the monitor's current status
    monitor.status = result.success ? "up" : "down";
    await monitor.save();

    return res.status(201).json({
      success: true,
      message: "Website check completed",
      data: checkResult
    });
  } catch (error) {
    console.error("Website check error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to check website"
    });
  }
});

module.exports = router;

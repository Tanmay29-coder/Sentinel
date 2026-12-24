
const express = require("express");
const Incident = require("../models/incident.model");

const router = express.Router();

// Get all incidents
router.get("/", async (req, res) => {
  try {
    const incidents = await Incident.find()
      .populate("pc", "name hostname operatingSystem")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: incidents.length,
      data: incidents
    });

  } catch (error) {
    console.error("Fetch incidents error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch incidents"
    });
  }
});

// Get a single incident by ID
router.get("/:id", async (req, res) => {
  try {
    const incident = await Incident.findById(req.params.id)
      .populate("pc", "name hostname operatingSystem");

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: "Incident not found"
      });
    }

    return res.status(200).json({
      success: true,
      data: incident
    });

  } catch (error) {
    console.error("Fetch incident error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch incident"
    });
  }
});

module.exports = router;

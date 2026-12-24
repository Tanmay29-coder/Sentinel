
const mongoose = require("mongoose");

const incidentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true
    },

    description: {
      type: String,
      default: ""
    },

    type: {
      type: String,
      enum: ["pc", "website", "api"],
      required: true
    },

    status: {
      type: String,
      enum: ["open", "resolved"],
      default: "open"
    },

    severity: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      default: "high"
    },

    pc: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PC",
      default: null
    },

    monitor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Monitor",
      default: null
    },

    startedAt: {
      type: Date,
      default: Date.now
    },

    resolvedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Incident", incidentSchema);

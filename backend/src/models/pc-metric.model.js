
const mongoose = require("mongoose");

const pcMetricSchema = new mongoose.Schema(
  {
    pc: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PC",
      required: true,
      index: true
    },

    cpuUsage: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },

    ramUsage: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },

    ramTotal: {
      type: Number,
      required: true,
      min: 0
    },

    ramUsed: {
      type: Number,
      required: true,
      min: 0
    },

    disks: [
      {
        drive: {
          type: String,
          required: true
        },

        usage: {
          type: Number,
          required: true,
          min: 0,
          max: 100
        },

        total: {
          type: Number,
          required: true,
          min: 0
        },

        used: {
          type: Number,
          required: true,
          min: 0
        }
      }
    ],

    recordedAt: {
      type: Date,
      default: Date.now,
      index: true
    }
  },
  {
    timestamps: true
  }
);

pcMetricSchema.index({ pc: 1, recordedAt: -1 });

module.exports = mongoose.model("PCMetric", pcMetricSchema);

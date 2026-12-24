
const mongoose = require("mongoose");

const checkResultSchema = new mongoose.Schema(
  {
    monitor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Monitor",
      required: true
    },

    success: {
      type: Boolean,
      required: true
    },

    statusCode: {
      type: Number,
      default: null
    },

    responseTime: {
      type: Number,
      required: true
    },

    error: {
      type: String,
      default: null
    },

    checkedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

checkResultSchema.index({ monitor: 1, checkedAt: -1 });

module.exports = mongoose.model("CheckResult", checkResultSchema);

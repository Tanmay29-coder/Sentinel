
const mongoose = require("mongoose");

const pcSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "PC name is required"],
      trim: true,
      maxlength: 100
    },

    hostname: {
      type: String,
      required: [true, "PC hostname is required"],
      trim: true
    },

    operatingSystem: {
      type: String,
      default: "Windows"
    },

    status: {
      type: String,
      enum: ["pending", "online", "offline"],
      default: "pending"
    },

    lastSeen: {
      type: Date,
      default: null
    },

    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

pcSchema.index({ hostname: 1 });

module.exports = mongoose.model("PC", pcSchema);


const mongoose = require("mongoose");

const monitorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Monitor name is required"],
      trim: true,
      maxlength: 100
    },

    url: {
      type: String,
      required: [true, "Website URL is required"],
      trim: true,
      validate: {
        validator: function (value) {
          try {
            const parsedUrl = new URL(value);

            return (
              parsedUrl.protocol === "http:" ||
              parsedUrl.protocol === "https:"
            );
          } catch {
            return false;
          }
        },
        message: "Please provide a valid HTTP or HTTPS URL"
      }
    },

    checkInterval: {
      type: Number,
      default: 60,
      min: 30
    },

    failureThreshold: {
      type: Number,
      default: 3,
      min: 1
    },

    status: {
      type: String,
      enum: ["unknown", "up", "down"],
      default: "unknown"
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

module.exports = mongoose.model("Monitor", monitorSchema);

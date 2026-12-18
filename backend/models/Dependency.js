
const mongoose = require("mongoose");

const dependencySchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true
    },

    name: {
      type: String,
      required: true,
      trim: true
    },

    version: {
      type: String,
      required: true,
      trim: true
    },

    latestVersion: {
      type: String,
      trim: true,
      default: ""
    },

    packageManager: {
      type: String,
      enum: ["npm", "pip", "maven", "other"],
      default: "npm"
    },

    riskLevel: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      default: "low"
    },

    notes: {
      type: String,
      trim: true,
      default: ""
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Dependency", dependencySchema);

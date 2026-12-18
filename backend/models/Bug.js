const mongoose = require("mongoose");

const bugSchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true
    },

    title: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      required: true,
      trim: true
    },

    severity: {
      type: String,
      enum: ["critical", "high", "medium", "low"],
      required: true
    },

    status: {
      type: String,
      enum: ["open", "in-progress", "resolved"],
      default: "open"
    },

    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },

    environment: {
      type: String,
      enum: ["development", "testing", "production"],
      default: "development"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Bug", bugSchema);
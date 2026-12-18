
const mongoose = require("mongoose");

const releaseSchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true
    },

    version: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      trim: true,
      default: ""
    },

    status: {
      type: String,
      enum: [
        "planned",
        "ready",
        "needs-attention",
        "blocked",
        "deployed",
        "cancelled"
      ],
      default: "planned"
    },

    riskScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },

    releaseNotes: {
      type: String,
      trim: true,
      default: ""
    },

    scheduledDate: {
      type: Date,
      default: null
    },

    deployedAt: {
      type: Date,
      default: null
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Release", releaseSchema);

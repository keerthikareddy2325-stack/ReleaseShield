
const mongoose = require("mongoose");

const securityIssueSchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true
    },

    dependency: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Dependency",
      default: null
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

    cveId: {
      type: String,
      trim: true,
      default: ""
    },

    recommendation: {
      type: String,
      trim: true,
      default: ""
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("SecurityIssue", securityIssueSchema);

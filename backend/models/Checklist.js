
const mongoose = require("mongoose");

const checklistSchema = new mongoose.Schema(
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
      trim: true,
      default: ""
    },

    completed: {
      type: Boolean,
      default: false
    },

    category: {
      type: String,
      enum: [
        "Security",
        "Testing",
        "Deployment",
        "Code Quality",
        "Documentation",
        "Other"
      ],
      default: "Security"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Checklist", checklistSchema);

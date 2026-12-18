
const mongoose = require("mongoose");

const Project = require("../models/Project");
const SecurityIssue = require("../models/SecurityIssue");
const Bug = require("../models/Bug");
const Checklist = require("../models/Checklist");
const Incident = require("../models/Incident");

const calculateRisk = require("../services/riskEngine");

// GET PROJECT RISK ASSESSMENT
const getRiskAssessment = async (req, res) => {
  try {
    const { projectId } = req.params;

    // Validate project ID
    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({
        message: "Invalid project ID."
      });
    }

    // Check project ownership
    const project = await Project.findOne({
      _id: projectId,
      owner: req.user.userId
    });

    if (!project) {
      return res.status(404).json({
        message: "Project not found."
      });
    }

    // Fetch security issues
    const securityIssues = await SecurityIssue.find({
      project: projectId
    });

    // Fetch bugs
    const bugs = await Bug.find({
      project: projectId
    });

    // Fetch checklist items
    const checklistItems = await Checklist.find({
      project: projectId
    });

    // Fetch incidents
    const incidents = await Incident.find({
      project: projectId
    });

    // Calculate risk score
    const assessment = calculateRisk({
      securityIssues,
      bugs,
      checklistItems,
      incidents
    });

    res.status(200).json({
      message: "Risk assessment completed successfully",

      project: {
        id: project._id,
        name: project.name
      },

      assessment,

      summary: {
        totalSecurityIssues: securityIssues.length,
        totalBugs: bugs.length,
        totalChecklistItems: checklistItems.length,

        completedChecklistItems: checklistItems.filter(
          (item) => item.completed
        ).length,

        incompleteChecklistItems: checklistItems.filter(
          (item) => !item.completed
        ).length,

        totalIncidents: incidents.length,

        unresolvedProductionIncidents: incidents.filter(
          (incident) =>
            incident.status !== "resolved" &&
            incident.environment === "production"
        ).length
      }
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to calculate risk assessment.",
      error: error.message
    });
  }
};

module.exports = {
  getRiskAssessment
};

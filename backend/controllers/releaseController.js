
const mongoose = require("mongoose");

const Release = require("../models/Release");
const Project = require("../models/Project");
const SecurityIssue = require("../models/SecurityIssue");
const Bug = require("../models/Bug");
const Incident = require("../models/Incident");
const Checklist = require("../models/Checklist");

const calculateRisk = require("../services/riskEngine");

// Calculate latest project risk
const getProjectRisk = async (projectId) => {
  const [
    securityIssues,
    bugs,
    incidents,
    checklistItems
  ] = await Promise.all([
    SecurityIssue.find({ project: projectId }),
    Bug.find({ project: projectId }),
    Incident.find({ project: projectId }),
    Checklist.find({ project: projectId })
  ]);

  return calculateRisk({
    securityIssues,
    bugs,
    incidents,
    checklistItems
  });
};

// Convert risk assessment into release status
const getReleaseStatus = (assessment) => {
  if (assessment.releaseStatus === "Blocked") {
    return "blocked";
  }

  if (assessment.releaseStatus === "Needs Attention") {
    return "needs-attention";
  }

  return "ready";
};

// CREATE RELEASE
const createRelease = async (req, res) => {
  try {
    const {
      project,
      version,
      description,
      releaseNotes,
      scheduledDate
    } = req.body;

    if (!project || !version || !version.trim()) {
      return res.status(400).json({
        message: "Project and version are required."
      });
    }

    if (!mongoose.Types.ObjectId.isValid(project)) {
      return res.status(400).json({
        message: "Invalid project ID."
      });
    }

    if (
      req.body.riskScore !== undefined ||
      req.body.status !== undefined ||
      req.body.deployedAt !== undefined
    ) {
      return res.status(400).json({
        message: "Risk score and release status are managed by the server."
      });
    }

    const existingProject = await Project.findOne({
      _id: project,
      owner: req.user.userId
    });

    if (!existingProject) {
      return res.status(404).json({
        message: "Project not found."
      });
    }

    const assessment = await getProjectRisk(project);

    const release = await Release.create({
      project,
      version,
      description,
      releaseNotes,
      scheduledDate,
      riskScore: assessment.riskScore,
      status: getReleaseStatus(assessment),
      createdBy: req.user.userId
    });

    return res.status(201).json({
      message: "Release created successfully.",
      assessment,
      release
    });

  } catch (error) {
    return res.status(500).json({
      message: "Failed to create release.",
      error: error.message
    });
  }
};

// GET ALL RELEASES FOR A PROJECT
const getReleases = async (req, res) => {
  try {
    const { projectId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({
        message: "Invalid project ID."
      });
    }

    const project = await Project.findOne({
      _id: projectId,
      owner: req.user.userId
    });

    if (!project) {
      return res.status(404).json({
        message: "Project not found."
      });
    }

    const releases = await Release.find({
      project: projectId
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      count: releases.length,
      releases
    });

  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch releases.",
      error: error.message
    });
  }
};

// UPDATE RELEASE
const updateRelease = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid release ID."
      });
    }

    if (
      req.body.riskScore !== undefined ||
      req.body.deployedAt !== undefined ||
      req.body.status !== undefined
    ) {
      return res.status(400).json({
        message: "Release status, risk score and deployment time cannot be changed through editing."
      });
    }

    const release = await Release.findById(id);

    if (!release) {
      return res.status(404).json({
        message: "Release not found."
      });
    }

    const project = await Project.findOne({
      _id: release.project,
      owner: req.user.userId
    });

    if (!project) {
      return res.status(403).json({
        message: "You are not authorized to update this release."
      });
    }

    if (release.status === "deployed") {
      return res.status(400).json({
        message: "A deployed release cannot be edited."
      });
    }

    if (release.status === "cancelled") {
      return res.status(400).json({
        message: "A cancelled release cannot be edited."
      });
    }

    const allowedFields = [
      "version",
      "description",
      "releaseNotes",
      "scheduledDate"
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        release[field] = req.body[field];
      }
    });

    const assessment = await getProjectRisk(release.project);

    release.riskScore = assessment.riskScore;
    release.status = getReleaseStatus(assessment);

    await release.save();

    return res.status(200).json({
      message: "Release updated successfully.",
      assessment,
      release
    });

  } catch (error) {
    return res.status(400).json({
      message: "Failed to update release.",
      error: error.message
    });
  }
};

// DEPLOY RELEASE
const deployRelease = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid release ID."
      });
    }

    const release = await Release.findById(id);

    if (!release) {
      return res.status(404).json({
        message: "Release not found."
      });
    }

    const project = await Project.findOne({
      _id: release.project,
      owner: req.user.userId
    });

    if (!project) {
      return res.status(403).json({
        message: "You are not authorized to deploy this release."
      });
    }

    if (release.status === "deployed") {
      return res.status(400).json({
        message: "This release has already been deployed."
      });
    }

    if (release.status === "cancelled") {
      return res.status(400).json({
        message: "A cancelled release cannot be deployed."
      });
    }

    // Always calculate the latest project risk before deployment
    const assessment = await getProjectRisk(release.project);

    if (
      assessment.releaseStatus !== "Ready" ||
      assessment.criticalBlocker
    ) {
      return res.status(409).json({
        message: "Deployment rejected. Project risk must be Ready.",
        assessment
      });
    }

    release.riskScore = assessment.riskScore;
    release.status = "deployed";
    release.deployedAt = new Date();

    await release.save();

    return res.status(200).json({
      message: "Release deployed successfully.",
      release,
      assessment
    });

  } catch (error) {
    return res.status(500).json({
      message: "Failed to deploy release.",
      error: error.message
    });
  }
};

// DELETE RELEASE
const deleteRelease = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid release ID."
      });
    }

    const release = await Release.findById(id);

    if (!release) {
      return res.status(404).json({
        message: "Release not found."
      });
    }

    const project = await Project.findOne({
      _id: release.project,
      owner: req.user.userId
    });

    if (!project) {
      return res.status(403).json({
        message: "You are not authorized to delete this release."
      });
    }

    await Release.findByIdAndDelete(id);

    return res.status(200).json({
      message: "Release deleted successfully."
    });

  } catch (error) {
    return res.status(500).json({
      message: "Failed to delete release.",
      error: error.message
    });
  }
};

module.exports = {
  createRelease,
  getReleases,
  updateRelease,
  deployRelease,
  deleteRelease
};


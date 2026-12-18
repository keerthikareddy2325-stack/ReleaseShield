
const mongoose = require("mongoose");

const Incident = require("../models/Incident");
const Project = require("../models/Project");

// CREATE INCIDENT
const createIncident = async (req, res) => {
  try {
    const {
      project,
      title,
      description,
      severity,
      environment
    } = req.body;

    if (!project || !title || !description || !severity) {
      return res.status(400).json({
        message: "Project, title, description and severity are required."
      });
    }

    if (!mongoose.Types.ObjectId.isValid(project)) {
      return res.status(400).json({
        message: "Invalid project ID."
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

    const incident = await Incident.create({
      project,
      title,
      description,
      severity,
      environment
    });

    res.status(201).json({
      message: "Incident created successfully.",
      incident
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to create incident.",
      error: error.message
    });
  }
};

// GET INCIDENTS
const getIncidents = async (req, res) => {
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

    const incidents = await Incident.find({
      project: projectId
    }).sort({ createdAt: -1 });

    res.status(200).json({
      count: incidents.length,
      incidents
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch incidents.",
      error: error.message
    });
  }
};

// UPDATE INCIDENT
const updateIncident = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid incident ID."
      });
    }

    const incident = await Incident.findById(id);

    if (!incident) {
      return res.status(404).json({
        message: "Incident not found."
      });
    }

    const project = await Project.findOne({
      _id: incident.project,
      owner: req.user.userId
    });

    if (!project) {
      return res.status(404).json({
        message: "Project not found."
      });
    }

    const allowedFields = [
      "title",
      "description",
      "severity",
      "status",
      "environment",
      "resolution"
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        incident[field] = req.body[field];
      }
    });

    await incident.save();

    res.status(200).json({
      message: "Incident updated successfully.",
      incident
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to update incident.",
      error: error.message
    });
  }
};

// DELETE INCIDENT
const deleteIncident = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid incident ID."
      });
    }

    const incident = await Incident.findById(id);

    if (!incident) {
      return res.status(404).json({
        message: "Incident not found."
      });
    }

    const project = await Project.findOne({
      _id: incident.project,
      owner: req.user.userId
    });

    if (!project) {
      return res.status(404).json({
        message: "Project not found."
      });
    }

    await incident.deleteOne();

    res.status(200).json({
      message: "Incident deleted successfully."
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to delete incident.",
      error: error.message
    });
  }
};

module.exports = {
  createIncident,
  getIncidents,
  updateIncident,
  deleteIncident
};
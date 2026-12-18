
const Project = require("../models/Project");

// ===================================
// CREATE PROJECT
// ===================================

const createProject = async (req, res) => {
  try {
    const { name, description, repositoryUrl, status } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: "Project name is required"
      });
    }

    const project = await Project.create({
      name: name.trim(),
      description,
      repositoryUrl,
      status,
      owner: req.user.userId
    });

    res.status(201).json({
      message: "Project created successfully",
      project
    });

  } catch (error) {
    console.error("Create project error:", error.message);

    res.status(500).json({
      message: "Failed to create project"
    });
  }
};


// ===================================
// GET ALL USER PROJECTS
// ===================================

const getProjects = async (req, res) => {
  try {
    const projects = await Project.find({
      owner: req.user.userId
    }).sort({ createdAt: -1 });

    res.status(200).json({
      count: projects.length,
      projects
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch projects"
    });
  }
};


// ===================================
// GET SINGLE PROJECT
// ===================================

const getProjectById = async (req, res) => {
  try {
    const project = await Project.findOne({
      _id: req.params.id,
      owner: req.user.userId
    });

    if (!project) {
      return res.status(404).json({
        message: "Project not found"
      });
    }

    res.status(200).json({
      project
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch project"
    });
  }
};


// ===================================
// UPDATE PROJECT
// ===================================

const updateProject = async (req, res) => {
  try {
    const allowedFields = [
      "name",
      "description",
      "repositoryUrl",
      "status"
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (updates.name !== undefined) {
      if (typeof updates.name !== "string" || !updates.name.trim()) {
        return res.status(400).json({
          message: "Project name cannot be empty"
        });
      }

      updates.name = updates.name.trim();
    }

    const project = await Project.findOneAndUpdate(
      {
        _id: req.params.id,
        owner: req.user.userId
      },
      updates,
      {
        new: true,
        runValidators: true
      }
    );

    if (!project) {
      return res.status(404).json({
        message: "Project not found"
      });
    }

    res.status(200).json({
      message: "Project updated successfully",
      project
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to update project"
    });
  }
};


// ===================================
// DELETE PROJECT
// ===================================

const deleteProject = async (req, res) => {
  try {
    const project = await Project.findOneAndDelete({
      _id: req.params.id,
      owner: req.user.userId
    });

    if (!project) {
      return res.status(404).json({
        message: "Project not found"
      });
    }

    res.status(200).json({
      message: "Project deleted successfully"
    });

  } catch (error) {
  console.error("Update project error:", error);

  res.status(500).json({
    message: "Failed to update project"
  });
}
};


// ===================================
// EXPORT FUNCTIONS
// ===================================

module.exports = {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject
};

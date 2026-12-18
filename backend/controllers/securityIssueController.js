
const SecurityIssue = require("../models/SecurityIssue");
const Project = require("../models/Project");
const Dependency = require("../models/Dependency");

// CREATE SECURITY ISSUE
const createSecurityIssue = async (req, res) => {
  try {
    const {
      project,
      dependency,
      title,
      description,
      severity,
      status,
      cveId,
      recommendation
    } = req.body;

    if (!project || !title || !description || !severity) {
      return res.status(400).json({
        message: "Project, title, description and severity are required"
      });
    }

    const existingProject = await Project.findOne({
      _id: project,
      owner: req.user.userId
    });

    if (!existingProject) {
      return res.status(404).json({
        message: "Project not found"
      });
    }

    if (dependency) {
      const existingDependency = await Dependency.findOne({
        _id: dependency,
        project
      });

      if (!existingDependency) {
        return res.status(404).json({
          message: "Dependency not found in this project"
        });
      }
    }

    const securityIssue = await SecurityIssue.create({
      project,
      dependency: dependency || null,
      title: title.trim(),
      description: description.trim(),
      severity,
      status,
      cveId,
      recommendation
    });

    res.status(201).json({
      message: "Security issue created successfully",
      securityIssue
    });

  } catch (error) {
    console.error("Create security issue error:", error.message);
    res.status(500).json({
      message: "Failed to create security issue"
    });
  }
};

// GET ALL SECURITY ISSUES FOR A PROJECT
const getSecurityIssues = async (req, res) => {
  try {
    const existingProject = await Project.findOne({
      _id: req.params.projectId,
      owner: req.user.userId
    });

    if (!existingProject) {
      return res.status(404).json({
        message: "Project not found"
      });
    }

    const securityIssues = await SecurityIssue.find({
      project: req.params.projectId
    }).sort({ createdAt: -1 });

    res.status(200).json({
      count: securityIssues.length,
      securityIssues
    });

  } catch (error) {
    console.error("Get security issues error:", error.message);
    res.status(500).json({
      message: "Failed to fetch security issues"
    });
  }
};

// UPDATE SECURITY ISSUE
const updateSecurityIssue = async (req, res) => {
  try {
    const allowedFields = [
      "title",
      "description",
      "severity",
      "status",
      "dependency",
      "cveId",
      "recommendation"
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (updates.title !== undefined) {
      if (typeof updates.title !== "string" || !updates.title.trim()) {
        return res.status(400).json({
          message: "Title cannot be empty"
        });
      }
      updates.title = updates.title.trim();
    }

    if (updates.description !== undefined) {
      if (
        typeof updates.description !== "string" ||
        !updates.description.trim()
      ) {
        return res.status(400).json({
          message: "Description cannot be empty"
        });
      }
      updates.description = updates.description.trim();
    }

    const securityIssue = await SecurityIssue.findById(req.params.id);

    if (!securityIssue) {
      return res.status(404).json({
        message: "Security issue not found"
      });
    }

    const existingProject = await Project.findOne({
      _id: securityIssue.project,
      owner: req.user.userId
    });

    if (!existingProject) {
      return res.status(404).json({
        message: "Security issue not found"
      });
    }

    if (updates.dependency) {
      const existingDependency = await Dependency.findOne({
        _id: updates.dependency,
        project: securityIssue.project
      });

      if (!existingDependency) {
        return res.status(404).json({
          message: "Dependency not found in this project"
        });
      }
    }

    Object.assign(securityIssue, updates);
    await securityIssue.save();

    res.status(200).json({
      message: "Security issue updated successfully",
      securityIssue
    });

  } catch (error) {
    console.error("Update security issue error:", error.message);
    res.status(500).json({
      message: "Failed to update security issue"
    });
  }
};

// DELETE SECURITY ISSUE
const deleteSecurityIssue = async (req, res) => {
  try {
    const securityIssue = await SecurityIssue.findById(req.params.id);

    if (!securityIssue) {
      return res.status(404).json({
        message: "Security issue not found"
      });
    }

    const existingProject = await Project.findOne({
      _id: securityIssue.project,
      owner: req.user.userId
    });

    if (!existingProject) {
      return res.status(404).json({
        message: "Security issue not found"
      });
    }

    await SecurityIssue.findByIdAndDelete(req.params.id);

    res.status(200).json({
      message: "Security issue deleted successfully"
    });

  } catch (error) {
    console.error("Delete security issue error:", error.message);
    res.status(500).json({
      message: "Failed to delete security issue"
    });
  }
};

module.exports = {
  createSecurityIssue,
  getSecurityIssues,
  updateSecurityIssue,
  deleteSecurityIssue
};

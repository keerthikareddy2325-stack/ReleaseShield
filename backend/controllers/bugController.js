
const Bug = require("../models/Bug");
const Project = require("../models/Project");

// CREATE BUG
const createBug = async (req, res) => {
  try {
    const {
      project,
      title,
      description,
      severity,
      status,
      assignedTo,
      environment
    } = req.body;

    if (!project || !title || !description || !severity) {
      return res.status(400).json({
        message: "Project, title, description and severity are required."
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

    const bug = await Bug.create({
      project,
      title,
      description,
      severity,
      status,
      assignedTo: assignedTo || null,
      environment
    });

    res.status(201).json({
      message: "Bug created successfully",
      bug
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// GET BUGS BY PROJECT
const getBugs = async (req, res) => {
  try {
    const { projectId } = req.params;

    const project = await Project.findOne({
      _id: projectId,
      owner: req.user.userId
    });

    if (!project) {
      return res.status(404).json({
        message: "Project not found."
      });
    }

    const bugs = await Bug.find({
      project: projectId
    }).sort({ createdAt: -1 });

    res.status(200).json({
      count: bugs.length,
      bugs
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// UPDATE BUG
const updateBug = async (req, res) => {
  try {
    const { id } = req.params;

    const bug = await Bug.findById(id);

    if (!bug) {
      return res.status(404).json({
        message: "Bug not found."
      });
    }

    const project = await Project.findOne({
      _id: bug.project,
      owner: req.user.userId
    });

    if (!project) {
      return res.status(403).json({
        message: "Access denied."
      });
    }

    const allowedFields = [
      "title",
      "description",
      "severity",
      "status",
      "assignedTo",
      "environment"
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        bug[field] = req.body[field];
      }
    });

    await bug.save();

    res.status(200).json({
      message: "Bug updated successfully",
      bug
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// DELETE BUG
const deleteBug = async (req, res) => {
  try {
    const { id } = req.params;

    const bug = await Bug.findById(id);

    if (!bug) {
      return res.status(404).json({
        message: "Bug not found."
      });
    }

    const project = await Project.findOne({
      _id: bug.project,
      owner: req.user.userId
    });

    if (!project) {
      return res.status(403).json({
        message: "Access denied."
      });
    }

    await bug.deleteOne();

    res.status(200).json({
      message: "Bug deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

module.exports = {
  createBug,
  getBugs,
  updateBug,
  deleteBug
};

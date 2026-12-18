
const mongoose = require("mongoose");

const Checklist = require("../models/Checklist");
const Project = require("../models/Project");

// CREATE CHECKLIST ITEM
const createChecklistItem = async (req, res) => {
  try {
    const { project, title, description, category } = req.body;

    if (!project || !title) {
      return res.status(400).json({
        message: "Project and title are required."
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

    const checklistItem = await Checklist.create({
      project,
      title,
      description,
      category
    });

    res.status(201).json({
      message: "Checklist item created successfully.",
      checklistItem
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to create checklist item.",
      error: error.message
    });
  }
};

// GET CHECKLIST ITEMS
const getChecklistItems = async (req, res) => {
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

    const checklistItems = await Checklist.find({
      project: projectId
    }).sort({ createdAt: -1 });

    res.status(200).json({
      count: checklistItems.length,
      checklistItems
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch checklist items.",
      error: error.message
    });
  }
};

// UPDATE CHECKLIST ITEM
const updateChecklistItem = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid checklist item ID."
      });
    }

    const item = await Checklist.findById(id);

    if (!item) {
      return res.status(404).json({
        message: "Checklist item not found."
      });
    }

    const project = await Project.findOne({
      _id: item.project,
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
      "completed",
      "category"
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        item[field] = req.body[field];
      }
    });

    await item.save();

    res.status(200).json({
      message: "Checklist item updated successfully.",
      checklistItem: item
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to update checklist item.",
      error: error.message
    });
  }
};

// DELETE CHECKLIST ITEM
const deleteChecklistItem = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid checklist item ID."
      });
    }

    const item = await Checklist.findById(id);

    if (!item) {
      return res.status(404).json({
        message: "Checklist item not found."
      });
    }

    const project = await Project.findOne({
      _id: item.project,
      owner: req.user.userId
    });

    if (!project) {
      return res.status(404).json({
        message: "Project not found."
      });
    }

    await item.deleteOne();

    res.status(200).json({
      message: "Checklist item deleted successfully."
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to delete checklist item.",
      error: error.message
    });
  }
};

module.exports = {
  createChecklistItem,
  getChecklistItems,
  updateChecklistItem,
  deleteChecklistItem
};

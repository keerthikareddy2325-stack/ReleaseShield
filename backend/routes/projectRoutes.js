
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const validateObjectId = require("../middleware/validateObjectId");

const {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject
} = require("../controllers/projectController");

// Create project
router.post("/", protect, createProject);

// Get all projects
router.get("/", protect, getProjects);

// Get project by ID
router.get("/:id", protect, validateObjectId("id"), getProjectById);

// Update project
router.put("/:id", protect, validateObjectId("id"), updateProject);

// Delete project
router.delete("/:id", protect, validateObjectId("id"), deleteProject);

module.exports = router;

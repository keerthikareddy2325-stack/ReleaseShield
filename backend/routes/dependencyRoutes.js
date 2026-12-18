
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const validateObjectId = require("../middleware/validateObjectId");

const {
  createDependency,
  getDependencies,
  updateDependency,
  deleteDependency
} = require("../controllers/dependencyController");

// Create dependency
router.post("/", protect, createDependency);

// Get dependencies for a project
router.get(
  "/project/:projectId",
  protect,
  validateObjectId("projectId"),
  getDependencies
);

// Update dependency
router.put("/:id", protect, validateObjectId("id"), updateDependency);

// Delete dependency
router.delete("/:id", protect, validateObjectId("id"), deleteDependency);

module.exports = router;
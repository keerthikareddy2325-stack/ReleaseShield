
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const validateObjectId = require("../middleware/validateObjectId");

const {
  createSecurityIssue,
  getSecurityIssues,
  updateSecurityIssue,
  deleteSecurityIssue
} = require("../controllers/securityIssueController");

// Create security issue
router.post("/", protect, createSecurityIssue);

// Get security issues for a project
router.get(
  "/project/:projectId",
  protect,
  validateObjectId("projectId"),
  getSecurityIssues
);

// Update security issue
router.put("/:id", protect, validateObjectId("id"), updateSecurityIssue);

// Delete security issue
router.delete("/:id", protect, validateObjectId("id"), deleteSecurityIssue);

module.exports = router;

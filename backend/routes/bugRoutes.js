
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const validateObjectId = require("../middleware/validateObjectId");

const {
  createBug,
  getBugs,
  updateBug,
  deleteBug
} = require("../controllers/bugController");

// Create bug
router.post("/", protect, createBug);

// Get bugs for a project
router.get(
  "/project/:projectId",
  protect,
  validateObjectId("projectId"),
  getBugs
);

// Update bug
router.put("/:id", protect, validateObjectId("id"), updateBug);

// Delete bug
router.delete("/:id", protect, validateObjectId("id"), deleteBug);

module.exports = router;


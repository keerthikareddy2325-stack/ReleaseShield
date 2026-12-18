
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const validateObjectId = require("../middleware/validateObjectId");

const {
  createChecklistItem,
  getChecklistItems,
  updateChecklistItem,
  deleteChecklistItem
} = require("../controllers/checklistController");

// Create checklist item
router.post("/", protect, createChecklistItem);

// Get checklist items for a project
router.get(
  "/project/:projectId",
  protect,
  validateObjectId("projectId"),
  getChecklistItems
);

// Update checklist item
router.put("/:id", protect, validateObjectId("id"), updateChecklistItem);

// Delete checklist item
router.delete("/:id", protect, validateObjectId("id"), deleteChecklistItem);

module.exports = router;
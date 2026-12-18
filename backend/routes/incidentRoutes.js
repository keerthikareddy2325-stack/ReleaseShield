
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const validateObjectId = require("../middleware/validateObjectId");

const {
  createIncident,
  getIncidents,
  updateIncident,
  deleteIncident
} = require("../controllers/incidentController");

// Create incident
router.post("/", protect, createIncident);

// Get incidents for a project
router.get(
  "/project/:projectId",
  protect,
  validateObjectId("projectId"),
  getIncidents
);

// Update incident
router.put("/:id", protect, validateObjectId("id"), updateIncident);

// Delete incident
router.delete("/:id", protect, validateObjectId("id"), deleteIncident);

module.exports = router;
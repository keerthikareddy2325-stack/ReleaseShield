
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const validateObjectId = require("../middleware/validateObjectId");

const {
  createRelease,
  getReleases,
  updateRelease,
  deployRelease,
  deleteRelease
} = require("../controllers/releaseController");

// Create release
router.post("/", protect, createRelease);

// Get releases for a project
router.get(
  "/project/:projectId",
  protect,
  validateObjectId("projectId"),
  getReleases
);

// Deploy release
router.put(
  "/:id/deploy",
  protect,
  validateObjectId("id"),
  deployRelease
);

// Update release
router.put(
  "/:id",
  protect,
  validateObjectId("id"),
  updateRelease
);

// Delete release
router.delete(
  "/:id",
  protect,
  validateObjectId("id"),
  deleteRelease
);

module.exports = router;

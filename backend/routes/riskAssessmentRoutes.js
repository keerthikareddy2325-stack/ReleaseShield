
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const validateObjectId = require("../middleware/validateObjectId");

const {
  getRiskAssessment
} = require("../controllers/riskAssessmentController");

router.get(
  "/project/:projectId",
  protect,
  validateObjectId("projectId"),
  getRiskAssessment
);

module.exports = router;


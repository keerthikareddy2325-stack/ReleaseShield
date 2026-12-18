
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  getDashboardSummary
} = require("../controllers/dashboardController");

router.get(
  "/",
  (req, res, next) => {
    res.setHeader("X-Dashboard-Route", "updated-route");
    console.log("UPDATED DASHBOARD ROUTE REACHED");
    next();
  },
  protect,
  getDashboardSummary
);

module.exports = router;


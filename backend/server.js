
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");
require("dotenv").config();

// Import routes
const authRoutes = require("./routes/authRoutes");
const projectRoutes = require("./routes/projectRoutes");
const dependencyRoutes = require("./routes/dependencyRoutes");
const securityIssueRoutes = require("./routes/securityIssueRoutes");
const bugRoutes = require("./routes/bugRoutes");
const riskAssessmentRoutes = require("./routes/riskAssessmentRoutes");
const checklistRoutes = require("./routes/checklistRoutes");
const incidentRoutes = require("./routes/incidentRoutes");
const releaseRoutes = require("./routes/releaseRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");

// Import error middleware
const {
  notFound,
  errorHandler
} = require("./middleware/errorMiddleware");

const app = express();

// Security headers
app.use(helmet());

// CORS
const allowedOrigins = ["http://localhost:5173"];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
  })
);

// JSON request limit
app.use(express.json({ limit: "10kb" }));

// General API rate limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 200,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please try again later."
  }
});

app.use("/api", apiLimiter);

// Authentication rate limiter
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many authentication attempts. Please try again later."
  }
});

// Home route
app.get("/", (req, res) => {
  res.send("Welcome to ReleaseShield Backend!");
});

// API routes
app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/dependencies", dependencyRoutes);
app.use("/api/security-issues", securityIssueRoutes);
app.use("/api/bugs", bugRoutes);
app.use("/api/risk-assessments", riskAssessmentRoutes);
app.use("/api/checklists", checklistRoutes);
app.use("/api/incidents", incidentRoutes);
app.use("/api/releases", releaseRoutes);
app.use("/api/dashboard", dashboardRoutes);

// Error handling
app.use(notFound);
app.use(errorHandler);

// Start server after MongoDB connection
const startServer = async () => {
  try {
    console.log("Connecting to MongoDB...");

    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 10000
    });

    console.log("MongoDB connected successfully!");
    console.log("CONNECTED DATABASE:", mongoose.connection.name);
    console.log("CONNECTED HOST:", mongoose.connection.host);

    // Temporary database diagnostic
    const Project = require("./models/Project");

    const allProjects = await Project.find({})
      .select("_id name owner");

    console.log("TOTAL PROJECTS IN DATABASE:", allProjects.length);
    console.log("PROJECT DOCUMENTS:", allProjects);

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`ReleaseShield server running on port ${PORT}`);
    });

  } catch (error) {
    console.error("MongoDB connection failed:");
    console.error(error);
    process.exit(1);
  }
};

// Execute server
startServer();

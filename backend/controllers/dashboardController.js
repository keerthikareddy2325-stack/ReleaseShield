
const Project = require("../models/Project");
const Bug = require("../models/Bug");
const SecurityIssue = require("../models/SecurityIssue");
const Dependency = require("../models/Dependency");
const Incident = require("../models/Incident");
const Release = require("../models/Release");
const Checklist = require("../models/Checklist");

const calculateRisk = require("../services/riskEngine");

// GET DASHBOARD SUMMARY
const getDashboardSummary = async (req, res) => {
  try {
    console.log("\n========== DASHBOARD DEBUG ==========");
    console.log("DASHBOARD CONTROLLER CALLED");
    console.log("Authenticated user:", req.user);

    // Get projects belonging to logged-in user
    const userId = req.user.userId;

    console.log("Searching projects for user ID:", userId);

    const projects = await Project.find({
      owner: userId
    }).select("_id name status owner");

    console.log("Dashboard projects found:", projects.length);
    console.log(
      "Project owner IDs:",
      projects.map((project) => String(project.owner))
    );

    const projectIds = projects.map((project) => project._id);

    // Fetch project-related data
    const [
      bugs,
      securityIssues,
      dependencies,
      incidents,
      checklistItems,
      totalReleases,
      deployedReleases,
      blockedReleases,
      recentReleases
    ] = await Promise.all([
      Bug.find({ project: { $in: projectIds } }),

      SecurityIssue.find({ project: { $in: projectIds } }),

      Dependency.countDocuments({
        project: { $in: projectIds }
      }),

      Incident.find({ project: { $in: projectIds } }),

      Checklist.find({ project: { $in: projectIds } }),

      Release.countDocuments({
        project: { $in: projectIds }
      }),

      Release.countDocuments({
        project: { $in: projectIds },
        status: "deployed"
      }),

      Release.countDocuments({
        project: { $in: projectIds },
        status: "blocked"
      }),

      Release.find({ project: { $in: projectIds } })
        .sort({ createdAt: -1 })
        .limit(5)
        .select("version status riskScore project createdAt")
    ]);

    // Calculate counts
    const totalBugs = bugs.length;

    const openBugs = bugs.filter(
      (bug) => bug.status !== "resolved"
    ).length;

    const totalSecurityIssues = securityIssues.length;

    const openSecurityIssues = securityIssues.filter(
      (issue) => issue.status !== "resolved"
    ).length;

    const totalIncidents = incidents.length;

    const unresolvedIncidents = incidents.filter(
      (incident) => incident.status !== "resolved"
    ).length;

    const totalChecklistItems = checklistItems.length;

    const completedChecklistItems = checklistItems.filter(
      (item) => item.completed === true
    ).length;

    // Calculate live risk for every project
    const projectRiskData = projects.map((project) => {
      const projectBugs = bugs.filter(
        (bug) => String(bug.project) === String(project._id)
      );

      const projectSecurityIssues = securityIssues.filter(
        (issue) => String(issue.project) === String(project._id)
      );

      const projectIncidents = incidents.filter(
        (incident) => String(incident.project) === String(project._id)
      );

      const projectChecklistItems = checklistItems.filter(
        (item) => String(item.project) === String(project._id)
      );

      const assessment = calculateRisk({
        bugs: projectBugs,
        securityIssues: projectSecurityIssues,
        incidents: projectIncidents,
        checklistItems: projectChecklistItems
      });

      return {
        ...project.toObject(),
        riskScore: assessment.riskScore,
        releaseStatus: assessment.releaseStatus,
        criticalBlocker: assessment.criticalBlocker
      };
    });

    // Calculate risk summary
    const riskScores = projectRiskData.map(
      (project) => project.riskScore
    );

    const averageRiskScore =
      riskScores.length > 0
        ? riskScores.reduce((total, score) => total + score, 0) /
          riskScores.length
        : 0;

    const highestRiskScore =
      riskScores.length > 0
        ? Math.max(...riskScores)
        : 0;

    // Dashboard response
    const dashboardData = {
      message: "Dashboard data retrieved successfully.",

      summary: {
        totalProjects: projects.length,
        totalBugs,
        openBugs,
        totalSecurityIssues,
        openSecurityIssues,
        totalDependencies: dependencies,
        totalIncidents,
        unresolvedIncidents,
        totalReleases,
        deployedReleases,
        blockedReleases,
        totalChecklistItems,
        completedChecklistItems,
        incompleteChecklistItems:
          totalChecklistItems - completedChecklistItems
      },

      releaseRisk: {
        averageRiskScore: Number(averageRiskScore.toFixed(2)),
        highestRiskScore
      },

      projects: projectRiskData,
      recentReleases
    };

    console.log("Dashboard summary:", dashboardData.summary);
    console.log("Dashboard projects:", dashboardData.projects.length);
    console.log("========== END DASHBOARD DEBUG ==========\n");

    return res.status(200).json(dashboardData);

  } catch (error) {
    console.error("Dashboard error:", error);

    return res.status(500).json({
      message: "Failed to retrieve dashboard data.",
      error: error.message
    });
  }
};

module.exports = {
  getDashboardSummary
};


const calculateRisk = ({
  securityIssues = [],
  bugs = [],
  incidents = [],
  checklistItems = []
}) => {
  let riskScore = 0;
  let criticalBlocker = false;

  const reasons = [];

  // 1. Security Issue Risk
  securityIssues.forEach((issue) => {
    if (issue.status === "resolved") return;

    switch (issue.severity) {
      case "critical":
        riskScore += 25;
        criticalBlocker = true;
        reasons.push("Critical unresolved security issue");
        break;

      case "high":
        riskScore += 15;
        reasons.push("High severity security issue");
        break;

      case "medium":
        riskScore += 7;
        reasons.push("Medium severity security issue");
        break;

      case "low":
        riskScore += 3;
        reasons.push("Low severity security issue");
        break;
    }
  });

  // 2. Bug Risk
  bugs.forEach((bug) => {
    if (bug.status === "resolved") return;

    switch (bug.severity) {
      case "critical":
        riskScore += 15;
        criticalBlocker = true;
        reasons.push("Critical unresolved bug");
        break;

      case "high":
        riskScore += 10;
        reasons.push("High severity unresolved bug");
        break;

      case "medium":
        riskScore += 5;
        reasons.push("Medium severity unresolved bug");
        break;

      case "low":
        riskScore += 2;
        reasons.push("Low severity unresolved bug");
        break;
    }
  });

  // 3. Production Incident Risk
  incidents.forEach((incident) => {
    if (
      incident.status !== "resolved" &&
      incident.environment === "production"
    ) {
      riskScore += 15;
      reasons.push("Unresolved production incident");
    }
  });

  // 4. Incomplete Checklist Risk
  checklistItems.forEach((item) => {
    if (item.completed === false) {
      riskScore += 10;
      reasons.push("Incomplete security checklist item");
    }
  });

  // Maximum score is 100
  riskScore = Math.min(riskScore, 100);

  // Determine release status
  let releaseStatus;

  if (criticalBlocker || riskScore >= 50) {
    releaseStatus = "Blocked";
  } else if (riskScore >= 25) {
    releaseStatus = "Needs Attention";
  } else {
    releaseStatus = "Ready";
  }

  return {
    riskScore,
    releaseStatus,
    criticalBlocker,
    reasons
  };
};

module.exports = calculateRisk;

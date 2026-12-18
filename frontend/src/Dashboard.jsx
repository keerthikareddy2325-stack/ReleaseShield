
import { useEffect, useState } from "react";
import "./Dashboard.css";

import Projects from "./Projects";
import Bugs from "./Bugs";
import SecurityIssues from "./SecurityIssues";
import Dependencies from "./Dependencies";
import Checklists from "./Checklists";
import Incidents from "./Incidents";
import Releases from "./Releases";

const menuItems = [
  { id: "dashboard", icon: "▦", label: "Dashboard" },
  { id: "projects", icon: "◈", label: "Projects" },
  { id: "bugs", icon: "⚑", label: "Bug Tracking" },
  { id: "security", icon: "⛨", label: "Security Issues" },
  { id: "dependencies", icon: "⌘", label: "Dependencies" },
  { id: "checklists", icon: "☑", label: "Security Checklist" },
  { id: "incidents", icon: "⚠", label: "Incidents" },
  { id: "releases", icon: "⇧", label: "Releases" }
];

const workspaceDescriptions = {
  projects: "Create, view and manage your software projects.",
  bugs: "Track and manage software bugs and their severity.",
  security: "Monitor security vulnerabilities and their resolution.",
  dependencies: "Manage project dependencies and their risk levels.",
  checklists: "Review and manage security and deployment checklist items.",
  incidents: "Track production incidents and their resolution.",
  releases: "Manage software releases and deployment readiness."
};

function Dashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activePage, setActivePage] = useState("dashboard");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const token = localStorage.getItem("releaseShieldToken");

        const response = await fetch(
          "http://localhost:5000/api/dashboard",
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load dashboard");
        }

        setDashboard(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) {
    return <div className="dashboard-message">Loading dashboard...</div>;
  }

  if (error) {
    return <div className="dashboard-message error">Error: {error}</div>;
  }

  if (!dashboard) {
    return (
      <div className="dashboard-message">
        No dashboard data available.
      </div>
    );
  }

  const stats = dashboard.summary;

  const statCards = [
    { title: "Total Projects", value: stats.totalProjects, icon: "▦", color: "blue" },
    { title: "Total Bugs", value: stats.totalBugs, icon: "⚑", color: "orange" },
    { title: "Security Issues", value: stats.totalSecurityIssues, icon: "◈", color: "red" },
    { title: "Dependencies", value: stats.totalDependencies, icon: "⌘", color: "purple" },
    { title: "Incidents", value: stats.totalIncidents, icon: "⚠", color: "yellow" },
    { title: "Total Releases", value: stats.totalReleases, icon: "⇧", color: "green" }
  ];

  const currentMenu = menuItems.find(
    (item) => item.id === activePage
  );

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <span className="brand-logo">R</span>
          <span>ReleaseShield</span>
        </div>

        <div className="sidebar-label">WORKSPACE</div>

        {menuItems.map((item, index) => (
          <div key={item.id}>
            {index === 1 && (
              <div className="sidebar-label">MANAGEMENT</div>
            )}

            <button
              type="button"
              className={`nav-item ${
                activePage === item.id ? "active" : ""
              }`}
              onClick={() => setActivePage(item.id)}
            >
              <span>{item.icon}</span>
              {item.label}
            </button>
          </div>
        ))}

        <div className="sidebar-footer">
          <div className="online-dot"></div>
          System Online
          <p>ReleaseShield v1.0</p>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h2>
              {activePage === "dashboard"
                ? "Dashboard Overview"
                : currentMenu.label}
            </h2>

            <p>
              {activePage === "dashboard"
                ? "Monitor your software projects and release health."
                : workspaceDescriptions[activePage]}
            </p>
          </div>

          <div className="topbar-right">
            <span className="user-avatar">K</span>
            <div>
              <strong>Developer</strong>
              <p>Workspace</p>
            </div>
          </div>
        </header>

        {activePage === "dashboard" ? (
          <>
            <section className="welcome-section">
              <div>
                <h1>Welcome to ReleaseShield</h1>
                <p>
                  Track project health, identify security risks and manage
                  safer software releases.
                </p>
              </div>

              <span className="welcome-icon">🛡️</span>
            </section>

            <section className="section-heading">
              <div>
                <h2>Project Summary</h2>
                <p>Overview of your workspace activity</p>
              </div>
            </section>

            <section className="stats-grid">
              {statCards.map((card) => (
                <div className="stat-card" key={card.title}>
                  <div className={`stat-icon ${card.color}`}>
                    {card.icon}
                  </div>

                  <div>
                    <p>{card.title}</p>
                    <h2>{card.value ?? 0}</h2>
                  </div>
                </div>
              ))}
            </section>

            <section className="risk-section">
              <div className="section-heading">
                <div>
                  <h2>Release Risk Overview</h2>
                  <p>Current risk assessment across your projects</p>
                </div>
              </div>

              <div className="risk-grid">
                <div className="risk-card">
                  <p>Average Risk Score</p>
                  <h2>{dashboard.releaseRisk.averageRiskScore}</h2>
                  <span>Across all projects</span>
                </div>

                <div className="risk-card">
                  <p>Highest Risk Score</p>
                  <h2>{dashboard.releaseRisk.highestRiskScore}</h2>
                  <span>Maximum project risk</span>
                </div>

                <div className="risk-card">
                  <p>Deployed Releases</p>
                  <h2>{stats.deployedReleases}</h2>
                  <span>Successfully deployed</span>
                </div>

                <div className="risk-card">
                  <p>Blocked Releases</p>
                  <h2>{stats.blockedReleases}</h2>
                  <span>Releases requiring attention</span>
                </div>
              </div>
            </section>

            <section className="data-section">
              <div className="section-heading">
                <div>
                  <h2>Your Projects</h2>
                  <p>Project health and release readiness</p>
                </div>

                <span className="count-label">
                  {dashboard.projects.length} Project(s)
                </span>
              </div>

              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Project Name</th>
                      <th>Status</th>
                      <th>Risk Score</th>
                      <th>Release Readiness</th>
                      <th>Critical Blocker</th>
                    </tr>
                  </thead>

                  <tbody>
                    {dashboard.projects.map((project) => (
                      <tr key={project._id}>
                        <td><strong>{project.name}</strong></td>
                        <td>
                          <span className="status-badge development">
                            {project.status}
                          </span>
                        </td>
                        <td>{project.riskScore}</td>
                        <td>
                          <span
                            className={`status-badge ${
                              project.releaseStatus === "Ready"
                                ? "ready"
                                : project.releaseStatus === "Blocked"
                                  ? "blocked"
                                  : "attention"
                            }`}
                          >
                            {project.releaseStatus}
                          </span>
                        </td>
                        <td>
                          {project.criticalBlocker ? "Yes" : "No"}
                        </td>
                      </tr>
                    ))}

                    {dashboard.projects.length === 0 && (
                      <tr>
                        <td colSpan="5">No projects available.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="data-section">
              <div className="section-heading">
                <div>
                  <h2>Recent Releases</h2>
                  <p>Latest release activity</p>
                </div>
              </div>

              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Version</th>
                      <th>Status</th>
                      <th>Risk Score</th>
                      <th>Created Date</th>
                    </tr>
                  </thead>

                  <tbody>
                    {dashboard.recentReleases.map((release) => (
                      <tr key={release._id}>
                        <td><strong>{release.version}</strong></td>
                        <td>
                          <span
                            className={`status-badge ${
                              release.status === "deployed"
                                ? "ready"
                                : release.status === "blocked"
                                  ? "blocked"
                                  : "attention"
                            }`}
                          >
                            {release.status}
                          </span>
                        </td>
                        <td>{release.riskScore}</td>
                        <td>
                          {new Date(release.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}

                    {dashboard.recentReleases.length === 0 && (
                      <tr>
                        <td colSpan="4">No releases available.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        ) : activePage === "projects" ? (
          <Projects />
        ) : activePage === "bugs" ? (
          <Bugs />
        ) : activePage === "security" ? (
          <SecurityIssues />
        ) : activePage === "dependencies" ? (
          <Dependencies />
        ) : activePage === "checklists" ? (
          <Checklists />
        ) : activePage === "incidents" ? (
          <Incidents />
        ) : activePage === "releases" ? (
          <Releases />
        ) : null}

        <footer className="dashboard-footer">
          © 2026 ReleaseShield. Intelligent Software Release Risk Management.
        </footer>
      </main>
    </div>
  );
}

export default Dashboard;

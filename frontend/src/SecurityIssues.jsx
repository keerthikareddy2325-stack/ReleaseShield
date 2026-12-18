
import { useEffect, useState } from "react";

const PROJECTS_API = "http://localhost:5000/api/projects";
const SECURITY_API = "http://localhost:5000/api/security-issues";

function SecurityIssues() {
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState("");
  const [issues, setIssues] = useState([]);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [severity, setSeverity] = useState("high");
  const [status, setStatus] = useState("open");
  const [cveId, setCveId] = useState("");
  const [recommendation, setRecommendation] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const getHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("releaseShieldToken")}`
  });

  // LOAD PROJECTS
  useEffect(() => {
    let active = true;

    Promise.resolve()
      .then(() =>
        fetch(PROJECTS_API, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("releaseShieldToken")}`
          }
        })
      )
      .then(async (response) => {
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load projects.");
        }

        return data;
      })
      .then((data) => {
        if (!active) return;

        const projectList = Array.isArray(data)
          ? data
          : data.projects || [];

        setProjects(projectList);

        if (projectList.length > 0) {
          setSelectedProject(projectList[0]._id);
        } else {
          setSelectedProject("");
          setIssues([]);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || "Unable to load projects.");
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  // LOAD SECURITY ISSUES WHEN PROJECT CHANGES
  useEffect(() => {
    let active = true;

    if (!selectedProject) {
      return () => {
        active = false;
      };
    }

    Promise.resolve()
      .then(() => {
        if (active) {
          setLoading(true);
          setError("");
        }

        return fetch(
          `${SECURITY_API}/project/${selectedProject}`,
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${localStorage.getItem("releaseShieldToken")}`
            }
          }
        );
      })
      .then(async (response) => {
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load security issues.");
        }

        return data;
      })
      .then((data) => {
        if (!active) return;

        const issueList = Array.isArray(data)
          ? data
          : data.securityIssues || data.issues || [];

        setIssues(issueList);
      })
      .catch((err) => {
        if (active) {
          setError(err.message || "Unable to load security issues.");
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [selectedProject]);

  // RESET FORM
  const resetForm = () => {
    setTitle("");
    setDescription("");
    setSeverity("high");
    setStatus("open");
    setCveId("");
    setRecommendation("");
    setEditingId(null);
  };

  // LOAD SECURITY ISSUES (USED BY REFRESH AND CRUD ACTIONS)
  const loadIssues = async (projectId = selectedProject) => {
    if (!projectId) {
      setIssues([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${SECURITY_API}/project/${projectId}`,
        { headers: getHeaders() }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load security issues.");
      }

      const issueList = Array.isArray(data)
        ? data
        : data.securityIssues || data.issues || [];

      setIssues(issueList);
    } catch (err) {
      setError(err.message || "Unable to load security issues.");
    } finally {
      setLoading(false);
    }
  };

  // CREATE / UPDATE SECURITY ISSUE
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!selectedProject) {
      setError("Please select a project.");
      return;
    }

    if (!title.trim() || !description.trim()) {
      setError("Issue title and description are required.");
      return;
    }

    const issueData = {
      project: selectedProject,
      title: title.trim(),
      description: description.trim(),
      severity,
      status,
      cveId: cveId.trim(),
      recommendation: recommendation.trim()
    };

    try {
      const url = editingId
        ? `${SECURITY_API}/${editingId}`
        : SECURITY_API;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: getHeaders(),
        body: JSON.stringify(issueData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save security issue.");
      }

      setMessage(
        editingId
          ? "Security issue updated successfully."
          : "Security issue reported successfully."
      );

      resetForm();
      await loadIssues(selectedProject);
    } catch (err) {
      setError(err.message || "Unable to save security issue.");
    }
  };

  // EDIT SECURITY ISSUE
  const handleEdit = (issue) => {
    setEditingId(issue._id);
    setTitle(issue.title || "");
    setDescription(issue.description || "");
    setSeverity(issue.severity || "high");
    setStatus(issue.status || "open");
    setCveId(issue.cveId || "");
    setRecommendation(issue.recommendation || "");

    setMessage("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  // DELETE SECURITY ISSUE
  const handleDelete = async (id) => {
    if (!window.confirm(
      "Are you sure you want to delete this security issue?"
    )) {
      return;
    }

    setMessage("");
    setError("");

    try {
      const response = await fetch(`${SECURITY_API}/${id}`, {
        method: "DELETE",
        headers: getHeaders()
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete security issue.");
      }

      if (editingId === id) {
        resetForm();
      }

      setMessage("Security issue deleted successfully.");
      await loadIssues(selectedProject);
    } catch (err) {
      setError(err.message || "Unable to delete security issue.");
    }
  };

  return (
    <div className="page-content security-page">

      {/* PAGE HEADING */}
      <section className="welcome-section">
        <div>
          <h1>Security Issues</h1>
          <p>
            Track and manage software vulnerabilities and security risks.
          </p>
        </div>
      </section>

      {/* MESSAGES */}
      {message && (
        <div className="security-message success">
          {message}
        </div>
      )}

      {error && (
        <div className="security-message error">
          {error}
        </div>
      )}

      {/* REPORT / EDIT SECURITY ISSUE */}
      <section className="data-section security-form-section">

        <h2>
          {editingId ? "Edit Security Issue" : "Report Security Issue"}
        </h2>

        <p>
          Record and manage security vulnerabilities in your project.
        </p>

        <form onSubmit={handleSubmit} className="security-form">

          <div className="security-field">
            <label>Select Project</label>

            <select
              value={selectedProject}
              onChange={(e) => {
                resetForm();
                setMessage("");
                setError("");
                setIssues([]);
                setLoading(Boolean(e.target.value));
                setSelectedProject(e.target.value);
              }}
              required
            >
              <option value="">Select Project</option>

              {projects.map((project) => (
                <option key={project._id} value={project._id}>
                  {project.name}
                </option>
              ))}
            </select>
          </div>

          <div className="security-field">
            <label>Issue Title *</label>

            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter security issue title"
              required
            />
          </div>

          <div className="security-field">
            <label>Description *</label>

            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the security vulnerability"
              rows="3"
              required
            />
          </div>

          <div className="security-field">
            <label>Severity</label>

            <select
              value={severity}
              onChange={(e) => setSeverity(e.target.value)}
            >
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          <div className="security-field">
            <label>Status</label>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="open">Open</option>
              <option value="in-progress">In Progress</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>

          <div className="security-field">
            <label>CVE ID (Optional)</label>

            <input
              type="text"
              value={cveId}
              onChange={(e) => setCveId(e.target.value)}
              placeholder="Example: CVE-2026-12345"
            />
          </div>

          <div className="security-field">
            <label>Recommendation</label>

            <textarea
              value={recommendation}
              onChange={(e) => setRecommendation(e.target.value)}
              placeholder="Suggested action to resolve the issue"
              rows="3"
            />
          </div>

          <div className="security-form-actions">
            <button
              type="submit"
              className="security-primary-button"
              disabled={!selectedProject}
            >
              {editingId
                ? "Update Security Issue"
                : "Report Security Issue"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="security-cancel-button"
              >
                Cancel Edit
              </button>
            )}
          </div>

        </form>
      </section>

      {/* ALL SECURITY ISSUES */}
      <section className="data-section security-list-section">

        <div className="security-list-heading">
          <div>
            <h2>All Security Issues</h2>
            <p>
              View and manage reported security vulnerabilities.
            </p>
          </div>

          <span className="security-count">
            {issues.length} Security Issue(s)
          </span>
        </div>

        {loading ? (
          <p>Loading security issues...</p>
        ) : issues.length === 0 ? (
          <p>No security issues found for this project.</p>
        ) : (
          <div className="security-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Issue Title</th>
                  <th>Severity</th>
                  <th>Status</th>
                  <th>CVE ID</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {issues.map((issue) => (
                  <tr key={issue._id}>
                    <td>
                      <strong>{issue.title}</strong>

                      <div className="security-description">
                        {issue.description}
                      </div>
                    </td>

                    <td>
                      <span className={`security-severity ${issue.severity}`}>
                        {issue.severity}
                      </span>
                    </td>

                    <td>
                      <span className={`security-status ${issue.status}`}>
                        {issue.status}
                      </span>
                    </td>

                    <td>{issue.cveId || "N/A"}</td>

                    <td>
                      <div className="security-row-actions">
                        <button
                          type="button"
                          onClick={() => handleEdit(issue)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="delete"
                          onClick={() => handleDelete(issue._id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <button
          type="button"
          onClick={() => loadIssues(selectedProject)}
          className="security-refresh-button"
          disabled={!selectedProject || loading}
        >
          {loading ? "Refreshing..." : "Refresh Security Issues"}
        </button>

      </section>

      {/* PAGE-SPECIFIC STYLING */}
      <style>{`
        .security-page {
          font-size: 14px;
          color: #27364b;
        }

        .security-page .security-form-section,
        .security-page .security-list-section {
          background: #ffffff;
          padding: 25px;
          border-radius: 12px;
          margin-top: 25px;
          box-sizing: border-box;
        }

        .security-page .data-section h2 {
          font-size: 20px;
          font-weight: 600;
          margin: 0 0 8px;
        }

        .security-page .data-section p {
          font-size: 14px;
          color: #718096;
          line-height: 1.5;
        }

        .security-form {
          display: flex;
          flex-direction: column;
          gap: 18px;
          width: 100%;
          margin-top: 22px;
        }

        .security-field {
          display: flex;
          flex-direction: column;
          gap: 8px;
          width: 100%;
        }

        .security-field label {
          font-size: 14px;
          font-weight: 600;
          color: #27364b;
        }

        .security-field input,
        .security-field select,
        .security-field textarea {
          display: block;
          width: 100%;
          min-height: 45px;
          padding: 11px 13px;
          box-sizing: border-box;
          border: 1px solid #d9e0eb;
          border-radius: 7px;
          background: #ffffff;
          color: #27364b;
          font-size: 14px;
          font-family: inherit;
          font-weight: 400;
        }

        .security-field textarea {
          min-height: 100px;
          resize: vertical;
        }

        .security-field input:focus,
        .security-field select:focus,
        .security-field textarea:focus {
          outline: none;
          border-color: #173c70;
          box-shadow: 0 0 0 2px rgba(23, 60, 112, 0.1);
        }

        .security-form-actions,
        .security-row-actions {
          display: flex;
          align-items: center;
          gap: 9px;
          flex-wrap: wrap;
        }

        .security-form-actions button,
        .security-row-actions button,
        .security-refresh-button {
          padding: 10px 16px;
          border: none;
          border-radius: 7px;
          cursor: pointer;
          font-size: 13px;
          font-weight: 600;
          font-family: inherit;
        }

        .security-primary-button,
        .security-refresh-button {
          background: #173c70;
          color: #ffffff;
        }

        .security-cancel-button {
          background: #718096;
          color: #ffffff;
        }

        .security-row-actions button {
          background: #173c70;
          color: #ffffff;
        }

        .security-row-actions button.delete {
          background: #dc3545;
        }

        .security-page button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .security-list-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          flex-wrap: wrap;
          margin-bottom: 20px;
        }

        .security-count {
          background: #eaf1fb;
          color: #173c70;
          padding: 8px 14px;
          border-radius: 20px;
          font-size: 13px;
          font-weight: 600;
        }

        .security-table-container {
          width: 100%;
          overflow-x: auto;
        }

        .security-page .data-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 14px;
        }

        .security-page .data-table th,
        .security-page .data-table td {
          padding: 15px 12px;
          text-align: left;
          border-bottom: 1px solid #e8edf4;
          font-size: 13px;
        }

        .security-page .data-table th {
          color: #718096;
          font-weight: 600;
          background: #f8fafc;
        }

        .security-description {
          font-size: 13px;
          color: #718096;
          margin-top: 5px;
          line-height: 1.5;
        }

        .security-severity,
        .security-status {
          display: inline-block;
          padding: 5px 10px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
          text-transform: capitalize;
        }

        .security-severity.critical,
        .security-severity.high {
          background: #fee2e2;
          color: #991b1b;
        }

        .security-severity.medium {
          background: #fef3c7;
          color: #92400e;
        }

        .security-severity.low {
          background: #dcfce7;
          color: #166534;
        }

        .security-status.open {
          background: #fee2e2;
          color: #991b1b;
        }

        .security-status.in-progress {
          background: #fef3c7;
          color: #92400e;
        }

        .security-status.resolved {
          background: #dcfce7;
          color: #166534;
        }

        .security-refresh-button {
          margin-top: 18px;
        }

        .security-message {
          padding: 12px 15px;
          margin: 12px 0;
          border-radius: 7px;
          font-size: 14px;
        }

        .security-message.success {
          background: #e7f7ed;
          color: #18743a;
        }

        .security-message.error {
          background: #fee2e2;
          color: #991b1b;
        }

        @media (max-width: 650px) {
          .security-page .security-form-section,
          .security-page .security-list-section {
            padding: 16px;
          }

          .security-list-heading {
            align-items: flex-start;
          }
        }
      `}</style>

    </div>
  );
}

export default SecurityIssues;

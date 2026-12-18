
import { useCallback, useEffect, useMemo, useState } from "react";

const PROJECTS_API = "http://localhost:5000/api/projects";
const DEPENDENCIES_API = "http://localhost:5000/api/dependencies";

function Dependencies() {
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState("");
  const [dependencies, setDependencies] = useState([]);

  const [name, setName] = useState("");
  const [version, setVersion] = useState("");
  const [latestVersion, setLatestVersion] = useState("");
  const [packageManager, setPackageManager] = useState("npm");
  const [riskLevel, setRiskLevel] = useState("low");
  const [notes, setNotes] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const token = localStorage.getItem("releaseShieldToken");

  const headers = useMemo(
    () => ({
      "Content-Type": "application/json",
      Authorization: "Bearer " + token
    }),
    [token]
  );

  // Fetch projects.
  const requestProjects = useCallback(async () => {
    const response = await fetch(PROJECTS_API, { headers });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to load projects.");
    }

    return Array.isArray(data) ? data : data.projects || [];
  }, [headers]);

  // Fetch dependencies.
  const requestDependencies = useCallback(
    async (projectId) => {
      const url = DEPENDENCIES_API + "/project/" + projectId;

      const response = await fetch(url, { headers });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load dependencies.");
      }

      return Array.isArray(data) ? data : data.dependencies || [];
    },
    [headers]
  );

  // Load projects when the component mounts.
  useEffect(() => {
    let ignore = false;

    requestProjects()
      .then((projectList) => {
        if (ignore) return;

        setProjects(projectList);

        if (projectList.length > 0) {
          setSelectedProject((current) => current || projectList[0]._id);
        } else {
          setSelectedProject("");
        }
      })
      .catch((err) => {
        if (!ignore) {
          setError(err.message);
        }
      });

    return () => {
      ignore = true;
    };
  }, [requestProjects]);

  // Load dependencies whenever the selected project changes.
  useEffect(() => {
    if (!selectedProject) return undefined;

    let ignore = false;

    requestDependencies(selectedProject)
      .then((dependencyList) => {
        if (!ignore) {
          setDependencies(dependencyList);
        }
      })
      .catch((err) => {
        if (!ignore) {
          setError(err.message);
          setDependencies([]);
        }
      });

    return () => {
      ignore = true;
    };
  }, [selectedProject, requestDependencies]);

  // Refresh dependencies.
  const loadDependencies = async (projectId = selectedProject) => {
    if (!projectId) {
      setDependencies([]);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const dependencyList = await requestDependencies(projectId);
      setDependencies(dependencyList);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Reset form.
  const resetForm = () => {
    setName("");
    setVersion("");
    setLatestVersion("");
    setPackageManager("npm");
    setRiskLevel("low");
    setNotes("");
    setEditingId(null);
  };

  // Add or update dependency.
  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!selectedProject) {
      setError("Please select a project.");
      return;
    }

    const dependencyData = {
      project: selectedProject,
      name: name.trim(),
      version: version.trim(),
      latestVersion: latestVersion.trim(),
      packageManager,
      riskLevel,
      notes: notes.trim()
    };

    try {
      const url = editingId
        ? DEPENDENCIES_API + "/" + editingId
        : DEPENDENCIES_API;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers,
        body: JSON.stringify(dependencyData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save dependency.");
      }

      setMessage(
        editingId
          ? "Dependency updated successfully."
          : "Dependency added successfully."
      );

      resetForm();
      await loadDependencies(selectedProject);
    } catch (err) {
      setError(err.message);
    }
  };

  // Edit dependency.
  const handleEdit = (dependency) => {
    setEditingId(dependency._id);
    setName(dependency.name || "");
    setVersion(dependency.version || "");
    setLatestVersion(dependency.latestVersion || "");
    setPackageManager(dependency.packageManager || "npm");
    setRiskLevel(dependency.riskLevel || "low");
    setNotes(dependency.notes || "");

    setMessage("");
    setError("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Delete dependency.
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this dependency?")) {
      return;
    }

    setMessage("");
    setError("");

    try {
      const response = await fetch(DEPENDENCIES_API + "/" + id, {
        method: "DELETE",
        headers
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete dependency.");
      }

      setMessage("Dependency deleted successfully.");
      await loadDependencies(selectedProject);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="page-content dependency-page">
      <section className="welcome-section">
        <div>
          <h1>Dependencies</h1>
          <p>
            Manage software packages, versions and dependency risk levels.
          </p>
        </div>
      </section>

      {message && (
        <div className="dependency-message success">{message}</div>
      )}

      {error && (
        <div className="dependency-message error">{error}</div>
      )}

      <section className="data-section dependency-form-section">
        <h2>{editingId ? "Edit Dependency" : "Add New Dependency"}</h2>
        <p>Record and manage the packages used in your project.</p>

        <form onSubmit={handleSubmit} className="dependency-form">
          <div className="dependency-field">
            <label>Select Project</label>
            <select
              value={selectedProject}
              onChange={(e) => setSelectedProject(e.target.value)}
              required
            >
              {projects.map((project) => (
                <option key={project._id} value={project._id}>
                  {project.name}
                </option>
              ))}
            </select>
          </div>

          <div className="dependency-field">
            <label>Dependency Name *</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Example: React"
              required
            />
          </div>

          <div className="dependency-field">
            <label>Installed Version *</label>
            <input
              value={version}
              onChange={(e) => setVersion(e.target.value)}
              placeholder="Example: 18.2.0"
              required
            />
          </div>

          <div className="dependency-field">
            <label>Latest Version</label>
            <input
              value={latestVersion}
              onChange={(e) => setLatestVersion(e.target.value)}
              placeholder="Example: 19.0.0"
            />
          </div>

          <div className="dependency-field">
            <label>Package Manager</label>
            <select
              value={packageManager}
              onChange={(e) => setPackageManager(e.target.value)}
            >
              <option value="npm">npm</option>
              <option value="yarn">Yarn</option>
              <option value="pnpm">pnpm</option>
              <option value="pip">pip</option>
              <option value="maven">Maven</option>
              <option value="gradle">Gradle</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className="dependency-field">
            <label>Risk Level</label>
            <select
              value={riskLevel}
              onChange={(e) => setRiskLevel(e.target.value)}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>

          <div className="dependency-field">
            <label>Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Additional dependency information"
              rows="3"
            />
          </div>

          <div className="dependency-form-actions">
            <button
              type="submit"
              className="dependency-primary-button"
              disabled={!selectedProject}
            >
              {editingId ? "Update Dependency" : "Add Dependency"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="dependency-cancel-button"
              >
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="data-section dependency-list-section">
        <div className="dependency-list-heading">
          <div>
            <h2>All Dependencies</h2>
            <p>View and manage the packages registered in your project.</p>
          </div>

          <span className="dependency-count">
            {dependencies.length} Dependency(ies)
          </span>
        </div>

        {loading ? (
          <p>Loading dependencies...</p>
        ) : dependencies.length === 0 ? (
          <p>No dependencies found for this project.</p>
        ) : (
          <div className="dependency-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Installed Version</th>
                  <th>Latest Version</th>
                  <th>Package Manager</th>
                  <th>Risk Level</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {dependencies.map((dependency) => (
                  <tr key={dependency._id}>
                    <td>
                      <strong>{dependency.name}</strong>
                      {dependency.notes && (
                        <div className="dependency-notes">
                          {dependency.notes}
                        </div>
                      )}
                    </td>

                    <td>{dependency.version}</td>
                    <td>{dependency.latestVersion || "N/A"}</td>
                    <td>{dependency.packageManager}</td>
                    <td>
                      <span
                        className={"dependency-risk " + dependency.riskLevel}
                      >
                        {dependency.riskLevel}
                      </span>
                    </td>

                    <td>
                      <div className="dependency-row-actions">
                        <button
                          type="button"
                          onClick={() => handleEdit(dependency)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="delete"
                          onClick={() => handleDelete(dependency._id)}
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
          onClick={() => loadDependencies(selectedProject)}
          className="dependency-refresh-button"
          disabled={!selectedProject || loading}
        >
          {loading ? "Refreshing..." : "Refresh Dependencies"}
        </button>
      </section>

      <style>{`
        .dependency-page {
          color: #27364b;
          font-size: 14px;
        }

        .dependency-page .dependency-form-section,
        .dependency-page .dependency-list-section {
          background: #ffffff;
          padding: 25px;
          border-radius: 12px;
          margin-top: 25px;
          box-sizing: border-box;
        }

        .dependency-page .data-section h2 {
          font-size: 20px;
          font-weight: 600;
          margin: 0 0 8px;
        }

        .dependency-page .data-section p {
          font-size: 14px;
          color: #718096;
          line-height: 1.5;
        }

        .dependency-form {
          display: flex;
          flex-direction: column;
          gap: 18px;
          width: 100%;
          margin-top: 22px;
        }

        .dependency-field {
          display: flex;
          flex-direction: column;
          gap: 8px;
          width: 100%;
        }

        .dependency-field label {
          font-size: 14px;
          font-weight: 600;
          color: #27364b;
        }

        .dependency-field input,
        .dependency-field select,
        .dependency-field textarea {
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

        .dependency-field textarea {
          min-height: 100px;
          resize: vertical;
        }

        .dependency-field input:focus,
        .dependency-field select:focus,
        .dependency-field textarea:focus {
          outline: none;
          border-color: #173c70;
          box-shadow: 0 0 0 2px rgba(23, 60, 112, 0.1);
        }

        .dependency-form-actions {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }

        .dependency-form-actions button,
        .dependency-refresh-button {
          border: none;
          border-radius: 7px;
          padding: 11px 20px;
          font-size: 14px;
          font-weight: 600;
          font-family: inherit;
          cursor: pointer;
        }

        .dependency-primary-button,
        .dependency-refresh-button {
          background: #173c70;
          color: #ffffff;
        }

        .dependency-cancel-button {
          background: #718096;
          color: #ffffff;
        }

        .dependency-page button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .dependency-list-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          flex-wrap: wrap;
          margin-bottom: 20px;
        }

        .dependency-count {
          background: #eaf1fb;
          color: #173c70;
          padding: 8px 14px;
          border-radius: 20px;
          font-size: 13px;
          font-weight: 600;
        }

        .dependency-table-container {
          width: 100%;
          overflow-x: auto;
        }

        .dependency-page .data-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 14px;
        }

        .dependency-page .data-table th,
        .dependency-page .data-table td {
          padding: 15px 12px;
          text-align: left;
          border-bottom: 1px solid #e8edf4;
          font-size: 13px;
        }

        .dependency-page .data-table th {
          color: #718096;
          font-weight: 600;
          background: #f8fafc;
        }

        .dependency-notes {
          margin-top: 5px;
          color: #718096;
          font-size: 12px;
          line-height: 1.5;
        }

        .dependency-risk {
          display: inline-block;
          padding: 5px 10px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
          text-transform: capitalize;
        }

        .dependency-risk.low {
          background: #dcfce7;
          color: #166534;
        }

        .dependency-risk.medium {
          background: #fef3c7;
          color: #92400e;
        }

        .dependency-risk.high,
        .dependency-risk.critical {
          background: #fee2e2;
          color: #991b1b;
        }

        .dependency-row-actions {
          display: flex;
          gap: 7px;
        }

        .dependency-row-actions button {
          border: none;
          border-radius: 5px;
          padding: 7px 11px;
          background: #173c70;
          color: #ffffff;
          font-size: 12px;
          font-family: inherit;
          cursor: pointer;
        }

        .dependency-row-actions button.delete {
          background: #dc3545;
        }

        .dependency-refresh-button {
          margin-top: 18px;
        }

        .dependency-message {
          padding: 12px 15px;
          margin: 12px 0;
          border-radius: 7px;
          font-size: 14px;
        }

        .dependency-message.success {
          background: #e7f7ed;
          color: #18743a;
        }

        .dependency-message.error {
          background: #fee2e2;
          color: #991b1b;
        }

        @media (max-width: 650px) {
          .dependency-page .dependency-form-section,
          .dependency-page .dependency-list-section {
            padding: 16px;
          }

          .dependency-list-heading {
            align-items: flex-start;
          }
        }
      `}</style>
    </div>
  );
}

export default Dependencies;

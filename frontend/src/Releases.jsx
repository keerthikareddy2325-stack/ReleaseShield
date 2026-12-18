
import { useEffect, useState } from "react";

const API = "http://localhost:5000/api";

function Releases() {
  const [projects, setProjects] = useState([]);
  const [releases, setReleases] = useState([]);
  const [projectId, setProjectId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    version: "",
    description: "",
    releaseNotes: "",
    scheduledDate: ""
  });

  const getHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("releaseShieldToken")}`
  });

  // LOAD RELEASES (USED BY REFRESH AND CRUD ACTIONS)
  const loadReleases = async (id = projectId) => {
    if (!id) {
      setReleases([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API}/releases/project/${id}`, {
        method: "GET",
        headers: getHeaders()
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load releases.");
      }

      setReleases(data.releases || []);
    } catch (err) {
      setError(err.message || "Unable to load releases.");
    } finally {
      setLoading(false);
    }
  };

  // INITIAL PROJECT LOADING
  useEffect(() => {
    let active = true;

    Promise.resolve()
      .then(() =>
        fetch(`${API}/projects`, {
          method: "GET",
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

        const projectList = data.projects || [];

        setProjects(projectList);

        if (projectList.length > 0) {
          setProjectId(projectList[0]._id);
        } else {
          setProjectId("");
          setReleases([]);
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

  // LOAD RELEASES WHEN PROJECT CHANGES
  useEffect(() => {
    let active = true;

    if (!projectId) {
      return () => {
        active = false;
      };
    }

    Promise.resolve()
      .then(() =>
        fetch(`${API}/releases/project/${projectId}`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("releaseShieldToken")}`
          }
        })
      )
      .then(async (response) => {
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load releases.");
        }

        return data;
      })
      .then((data) => {
        if (active) {
          setReleases(data.releases || []);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || "Unable to load releases.");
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
  }, [projectId]);

  // HANDLE INPUT CHANGES
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previousForm) => ({
      ...previousForm,
      [name]: value
    }));
  };

  // RESET FORM
  const resetForm = () => {
    setForm({
      version: "",
      description: "",
      releaseNotes: "",
      scheduledDate: ""
    });

    setEditingId(null);
  };

  // CREATE / UPDATE RELEASE
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!projectId) {
      setError("Please select a project.");
      return;
    }

    if (!form.version.trim()) {
      setError("Please enter a release version.");
      return;
    }

    try {
      setSaving(true);

      const url = editingId
        ? `${API}/releases/${editingId}`
        : `${API}/releases`;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: getHeaders(),
        body: JSON.stringify({
          ...form,
          version: form.version.trim(),
          project: projectId
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save release.");
      }

      setMessage(
        editingId
          ? "Release updated successfully."
          : "Release created successfully."
      );

      resetForm();
      await loadReleases(projectId);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  // EDIT RELEASE
  const handleEdit = (release) => {
    setForm({
      version: release.version || "",
      description: release.description || "",
      releaseNotes: release.releaseNotes || "",
      scheduledDate: release.scheduledDate
        ? release.scheduledDate.substring(0, 10)
        : ""
    });

    setEditingId(release._id);
    setMessage("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  // DELETE RELEASE
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this release? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      const response = await fetch(`${API}/releases/${id}`, {
        method: "DELETE",
        headers: getHeaders()
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete release.");
      }

      setMessage("Release deleted successfully.");

      if (editingId === id) {
        resetForm();
      }

      await loadReleases(projectId);
    } catch (err) {
      setError(err.message || "Unable to delete release.");
    }
  };

  // DEPLOY RELEASE
  const handleDeploy = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to deploy this release?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      const response = await fetch(`${API}/releases/${id}/deploy`, {
        method: "PUT",
        headers: getHeaders()
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Deployment was not allowed.");
      }

      setMessage(data.message || "Release deployed successfully.");

      await loadReleases(projectId);
    } catch (err) {
      setError(err.message || "Deployment was not allowed.");
    }
  };

  // RELEASE READINESS
  const getReadiness = (score) => {
    const riskScore = Number(score) || 0;

    if (riskScore >= 50) {
      return { label: "Blocked", className: "blocked" };
    }

    if (riskScore >= 25) {
      return { label: "Needs Attention", className: "attention" };
    }

    return { label: "Ready", className: "ready" };
  };

  return (
    <div style={{ padding: "25px 0" }}>
      {/* SELECT PROJECT */}
      <section className="data-section">
        <div className="section-heading">
          <div>
            <h2>Select Project</h2>
            <p>Select a project to manage its software releases.</p>
          </div>
        </div>

        <div style={formStyle}>
          <div>
            <label style={labelStyle}>Project *</label>

            <select
              value={projectId}
              onChange={(e) => {
                const nextProjectId = e.target.value;

                resetForm();
                setMessage("");
                setError("");
                setReleases([]);
                setLoading(Boolean(nextProjectId));
                setProjectId(nextProjectId);
              }}
              style={inputStyle}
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
        </div>
      </section>

      {/* CREATE / EDIT RELEASE */}
      <section
        className="data-section"
        style={{ marginTop: "30px" }}
      >
        <div className="section-heading">
          <div>
            <h2>
              {editingId ? "Edit Release" : "Create New Release"}
            </h2>

            <p>
              {editingId
                ? "Update your release information."
                : "Create and manage software releases for your project."}
            </p>
          </div>
        </div>

        {message && <div style={successStyle}>{message}</div>}

        {error && <div style={errorStyle}>{error}</div>}

        <form onSubmit={handleSubmit} style={formStyle}>
          <div>
            <label style={labelStyle}>Version *</label>

            <input
              type="text"
              name="version"
              value={form.version}
              onChange={handleChange}
              placeholder="Example: 1.0.2"
              required
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Description</label>

            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Enter release description"
              rows="3"
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Release Notes</label>

            <textarea
              name="releaseNotes"
              value={form.releaseNotes}
              onChange={handleChange}
              placeholder="Enter release notes"
              rows="3"
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Scheduled Date</label>

            <input
              type="date"
              name="scheduledDate"
              value={form.scheduledDate}
              onChange={handleChange}
              style={inputStyle}
            />
          </div>

          <div style={{ display: "flex", gap: "10px" }}>
            <button
              type="submit"
              disabled={saving || !projectId}
              style={{
                ...buttonStyle,
                opacity: saving || !projectId ? 0.7 : 1
              }}
            >
              {saving
                ? "Please wait..."
                : editingId
                  ? "Update Release"
                  : "Create Release"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                style={{
                  ...buttonStyle,
                  background: "#718096"
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      {/* ALL RELEASES */}
      <section
        className="data-section"
        style={{ marginTop: "30px" }}
      >
        <div className="section-heading">
          <div>
            <h2>All Releases</h2>
            <p>View and manage your project releases.</p>
          </div>

          <span className="count-label">
            {releases.length} Release(s)
          </span>
        </div>

        {loading ? (
          <p>Loading releases...</p>
        ) : releases.length === 0 ? (
          <p>No releases found. Create your first release above.</p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Version</th>
                  <th>Description</th>
                  <th>Risk Score</th>
                  <th>Readiness</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {releases.map((release) => {
                  const readiness = getReadiness(release.riskScore);

                  return (
                    <tr key={release._id}>
                      <td>
                        <strong>{release.version}</strong>
                      </td>

                      <td>{release.description || "-"}</td>

                      <td>{release.riskScore ?? 0}/100</td>

                      <td>
                        <span
                          className={`status-badge ${readiness.className}`}
                        >
                          {readiness.label}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`status-badge ${
                            release.status === "deployed"
                              ? "ready"
                              : release.status === "blocked"
                                ? "blocked"
                                : "development"
                          }`}
                        >
                          {release.status}
                        </span>
                      </td>

                      <td>
                        <button
                          type="button"
                          onClick={() => handleEdit(release)}
                          style={actionStyle}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(release._id)}
                          style={{
                            ...actionStyle,
                            background: "#dc3545",
                            marginLeft: "8px"
                          }}
                        >
                          Delete
                        </button>

                        {release.status !== "deployed" &&
                          release.status !== "cancelled" && (
                            <button
                              type="button"
                              onClick={() => handleDeploy(release._id)}
                              style={{
                                ...actionStyle,
                                background: "#198754",
                                marginLeft: "8px"
                              }}
                            >
                              Deploy
                            </button>
                          )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <button
          type="button"
          onClick={() => loadReleases(projectId)}
          style={{
            ...buttonStyle,
            marginTop: "20px",
            background: "#526581"
          }}
        >
          Refresh Releases
        </button>
      </section>
    </div>
  );
}

// FORM STYLES - MATCH PROJECTS PAGE
const formStyle = {
  background: "#ffffff",
  padding: "25px",
  borderRadius: "12px",
  display: "grid",
  gap: "18px"
};

const labelStyle = {
  display: "block",
  marginBottom: "7px",
  fontWeight: "600",
  color: "#27364b"
};

const inputStyle = {
  display: "block",
  width: "100%",
  padding: "12px",
  border: "1px solid #d9e0eb",
  borderRadius: "7px",
  fontSize: "14px",
  boxSizing: "border-box",
  fontFamily: "inherit"
};

const buttonStyle = {
  padding: "12px 20px",
  background: "#173c70",
  color: "#ffffff",
  border: "none",
  borderRadius: "7px",
  cursor: "pointer",
  fontWeight: "600"
};

const actionStyle = {
  padding: "8px 12px",
  background: "#173c70",
  color: "#ffffff",
  border: "none",
  borderRadius: "5px",
  cursor: "pointer"
};

const successStyle = {
  background: "#e7f7ed",
  color: "#18743a",
  padding: "12px",
  borderRadius: "7px",
  margin: "15px 0"
};

const errorStyle = {
  background: "#fdeaea",
  color: "#b42318",
  padding: "12px",
  borderRadius: "7px",
  margin: "15px 0"
};

export default Releases;

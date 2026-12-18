
import { useCallback, useEffect, useState } from "react";

const PROJECTS_API = "http://localhost:5000/api/projects";
const BUGS_API = "http://localhost:5000/api/bugs";

function Bugs() {
  const [projects, setProjects] = useState([]);
  const [bugs, setBugs] = useState([]);
  const [selectedProject, setSelectedProject] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    title: "",
    description: "",
    severity: "medium",
    status: "open",
    environment: "development"
  });

  const getHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("releaseShieldToken")}`
  });

  // FETCH PROJECTS
  const fetchProjects = useCallback(async () => {
    const response = await fetch(PROJECTS_API, {
      headers: getHeaders()
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to load projects.");
    }

    const projectList = data.projects || [];
    setProjects(projectList);

    if (projectList.length > 0) {
      setSelectedProject((current) => {
        if (projectList.some((project) => project._id === current)) {
          return current;
        }

        return projectList[0]._id;
      });
    } else {
      setSelectedProject("");
      setBugs([]);
    }
  }, []);

  // FETCH BUGS
  const fetchBugs = useCallback(async (projectId) => {
    if (!projectId) {
      setBugs([]);
      return;
    }

    const response = await fetch(
      `${BUGS_API}/project/${projectId}`,
      {
        headers: getHeaders()
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to load bugs.");
    }

    setBugs(data.bugs || []);
  }, []);

  // LOAD PROJECTS ON PAGE LOAD
  useEffect(() => {
    const loadProjects = async () => {
      try {
        setLoading(true);
        setError("");
        await fetchProjects();
      } catch (err) {
        setError(err.message || "Unable to load projects.");
      } finally {
        setLoading(false);
      }
    };

    loadProjects();
  }, [fetchProjects]);

  // LOAD BUGS WHEN PROJECT CHANGES
  useEffect(() => {
    if (!selectedProject) return;

    const loadBugs = async () => {
      try {
        setLoading(true);
        setError("");
        await fetchBugs(selectedProject);
      } catch (err) {
        setError(err.message || "Unable to load bugs.");
      } finally {
        setLoading(false);
      }
    };

    loadBugs();
  }, [selectedProject, fetchBugs]);

  // HANDLE FORM INPUTS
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
      title: "",
      description: "",
      severity: "medium",
      status: "open",
      environment: "development"
    });

    setEditingId(null);
  };

  // CREATE / UPDATE BUG
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!selectedProject) {
      setError("Please create or select a project first.");
      return;
    }

    if (!form.title.trim() || !form.description.trim()) {
      setError("Please enter the bug title and description.");
      return;
    }

    try {
      setSaving(true);

      const url = editingId
        ? `${BUGS_API}/${editingId}`
        : BUGS_API;

      const payload = editingId
        ? form
        : {
            ...form,
            project: selectedProject
          };

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: getHeaders(),
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save bug.");
      }

      setMessage(
        editingId
          ? "Bug updated successfully."
          : "Bug created successfully."
      );

      resetForm();
      await fetchBugs(selectedProject);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  // EDIT BUG
  const handleEdit = (bug) => {
    setForm({
      title: bug.title || "",
      description: bug.description || "",
      severity: bug.severity || "medium",
      status: bug.status || "open",
      environment: bug.environment || "development"
    });

    setEditingId(bug._id);
    setMessage("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  // DELETE BUG
  const handleDelete = async (bugId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this bug?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      const response = await fetch(`${BUGS_API}/${bugId}`, {
        method: "DELETE",
        headers: getHeaders()
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete bug.");
      }

      setMessage("Bug deleted successfully.");

      if (editingId === bugId) {
        resetForm();
      }

      await fetchBugs(selectedProject);
    } catch (err) {
      setError(err.message || "Unable to delete bug.");
    }
  };

  // REFRESH DATA
  const handleRefresh = async () => {
    try {
      setError("");
      setMessage("");
      setLoading(true);

      await fetchProjects();

      if (selectedProject) {
        await fetchBugs(selectedProject);
      }
    } catch (err) {
      setError(err.message || "Unable to refresh data.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "25px 0" }}>

      {/* Bug Management Form */}
      <section className="data-section">
        <div className="section-heading">
          <div>
            <h2>{editingId ? "Edit Bug" : "Report New Bug"}</h2>
            <p>
              Record and manage software bugs in your project.
            </p>
          </div>
        </div>

        {message && (
          <div style={successStyle}>{message}</div>
        )}

        {error && (
          <div style={errorStyle}>{error}</div>
        )}

        {projects.length > 0 && (
          <div style={{ marginBottom: "20px" }}>
            <label style={labelStyle}>Select Project</label>

            <select
              value={selectedProject}
              onChange={(e) => {
                setSelectedProject(e.target.value);
                resetForm();
                setMessage("");
                setError("");
              }}
              style={inputStyle}
              disabled={Boolean(editingId)}
            >
              {projects.map((project) => (
                <option key={project._id} value={project._id}>
                  {project.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {projects.length === 0 && !loading ? (
          <p>Create a project before reporting bugs.</p>
        ) : (
          <form onSubmit={handleSubmit} style={formStyle}>
            <div>
              <label style={labelStyle}>Bug Title *</label>

              <input
                type="text"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Enter bug title"
                required
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>Description *</label>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Describe the bug and how it occurs"
                rows="4"
                required
                style={inputStyle}
              />
            </div>

            <div style={gridStyle}>
              <div>
                <label style={labelStyle}>Severity</label>

                <select
                  name="severity"
                  value={form.severity}
                  onChange={handleChange}
                  style={inputStyle}
                >
                  <option value="critical">Critical</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>

              <div>
                <label style={labelStyle}>Status</label>

                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  style={inputStyle}
                >
                  <option value="open">Open</option>
                  <option value="in-progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                </select>
              </div>

              <div>
                <label style={labelStyle}>Environment</label>

                <select
                  name="environment"
                  value={form.environment}
                  onChange={handleChange}
                  style={inputStyle}
                >
                  <option value="development">Development</option>
                  <option value="testing">Testing</option>
                  <option value="production">Production</option>
                </select>
              </div>
            </div>

            <div style={{ display: "flex", gap: "10px" }}>
              <button
                type="submit"
                disabled={saving}
                style={{
                  ...buttonStyle,
                  opacity: saving ? 0.7 : 1
                }}
              >
                {saving
                  ? "Please wait..."
                  : editingId
                    ? "Update Bug"
                    : "Report Bug"}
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
        )}
      </section>

      {/* Bugs List */}
      <section
        className="data-section"
        style={{ marginTop: "30px" }}
      >
        <div className="section-heading">
          <div>
            <h2>All Bugs</h2>
            <p>View and manage reported software bugs.</p>
          </div>

          <span className="count-label">
            {bugs.length} Bug(s)
          </span>
        </div>

        {loading ? (
          <p>Loading bugs...</p>
        ) : bugs.length === 0 ? (
          <p>No bugs found for this project.</p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Bug Title</th>
                  <th>Severity</th>
                  <th>Status</th>
                  <th>Environment</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {bugs.map((bug) => (
                  <tr key={bug._id}>
                    <td>
                      <strong>{bug.title}</strong>
                      <p style={{ marginTop: "5px", color: "#718096" }}>
                        {bug.description}
                      </p>
                    </td>

                    <td>
                      <span
                        className={`status-badge ${bug.severity}`}
                      >
                        {bug.severity}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`status-badge ${
                          bug.status === "resolved"
                            ? "ready"
                            : bug.status === "in-progress"
                              ? "attention"
                              : "blocked"
                        }`}
                      >
                        {bug.status}
                      </span>
                    </td>

                    <td>{bug.environment}</td>

                    <td>
                      <button
                        type="button"
                        onClick={() => handleEdit(bug)}
                        style={actionStyle}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(bug._id)}
                        style={{
                          ...actionStyle,
                          background: "#dc3545",
                          marginLeft: "8px"
                        }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <button
          type="button"
          onClick={handleRefresh}
          style={{
            ...buttonStyle,
            marginTop: "20px",
            background: "#526581"
          }}
        >
          Refresh Bugs
        </button>
      </section>
    </div>
  );
}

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

const gridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
  gap: "15px"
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

export default Bugs;

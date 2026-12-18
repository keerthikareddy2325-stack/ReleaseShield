
import { useEffect, useState } from "react";

const API_URL = "http://localhost:5000/api/projects";

function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    name: "",
    description: "",
    repositoryUrl: "",
    status: "planning"
  });

  const getHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("releaseShieldToken")}`
  });

  // FETCH PROJECTS WHEN COMPONENT LOADS
  useEffect(() => {
    let active = true;

    Promise.resolve()
      .then(() =>
        fetch(API_URL, {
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
          throw new Error(data.message || "Failed to fetch projects.");
        }

        return data;
      })
      .then((data) => {
        if (active) {
          setProjects(data.projects || []);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || "Unable to load projects.");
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
  }, []);

  // MANUAL PROJECT REFRESH
  const fetchProjects = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL, {
        method: "GET",
        headers: getHeaders()
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch projects.");
      }

      setProjects(data.projects || []);
    } catch (err) {
      setError(err.message || "Unable to load projects.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previousForm) => ({
      ...previousForm,
      [name]: value
    }));
  };

  const resetForm = () => {
    setForm({
      name: "",
      description: "",
      repositoryUrl: "",
      status: "planning"
    });

    setEditingId(null);
  };

  // CREATE / UPDATE PROJECT
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!form.name.trim()) {
      setError("Please enter a project name.");
      return;
    }

    try {
      setSaving(true);

      const url = editingId
        ? `${API_URL}/${editingId}`
        : API_URL;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: getHeaders(),
        body: JSON.stringify({
          ...form,
          name: form.name.trim()
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save project.");
      }

      setMessage(
        editingId
          ? "Project updated successfully."
          : "Project created successfully."
      );

      resetForm();
      await fetchProjects();
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  // EDIT PROJECT
  const handleEdit = (project) => {
    setForm({
      name: project.name || "",
      description: project.description || "",
      repositoryUrl: project.repositoryUrl || "",
      status: project.status || "planning"
    });

    setEditingId(project._id);
    setMessage("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  // DELETE PROJECT
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this project? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: getHeaders()
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete project.");
      }

      setMessage("Project deleted successfully.");

      if (editingId === id) {
        resetForm();
      }

      await fetchProjects();
    } catch (err) {
      setError(err.message || "Unable to delete project.");
    }
  };

  return (
    <div style={{ padding: "25px 0" }}>

      {/* Create and Edit Project Form */}
      <section className="data-section">
        <div className="section-heading">
          <div>
            <h2>{editingId ? "Edit Project" : "Create New Project"}</h2>
            <p>
              {editingId
                ? "Update your project information."
                : "Add a new software project to ReleaseShield."}
            </p>
          </div>
        </div>

        {message && (
          <div style={successStyle}>
            {message}
          </div>
        )}

        {error && (
          <div style={errorStyle}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={formStyle}>
          <div>
            <label style={labelStyle}>Project Name *</label>

            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Enter project name"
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
              placeholder="Describe your project"
              rows="3"
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Repository URL</label>

            <input
              type="url"
              name="repositoryUrl"
              value={form.repositoryUrl}
              onChange={handleChange}
              placeholder="https://github.com/username/project"
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Project Status</label>

            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              style={inputStyle}
            >
              <option value="planning">Planning</option>
              <option value="development">Development</option>
              <option value="testing">Testing</option>
              <option value="released">Released</option>
            </select>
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
                  ? "Update Project"
                  : "Create Project"}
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

      {/* Projects List */}
      <section
        className="data-section"
        style={{ marginTop: "30px" }}
      >
        <div className="section-heading">
          <div>
            <h2>All Projects</h2>
            <p>View and manage your software projects.</p>
          </div>

          <span className="count-label">
            {projects.length} Project(s)
          </span>
        </div>

        {loading ? (
          <p>Loading projects...</p>
        ) : projects.length === 0 ? (
          <p>No projects found. Create your first project above.</p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Project Name</th>
                  <th>Description</th>
                  <th>Repository</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {projects.map((project) => (
                  <tr key={project._id}>
                    <td>
                      <strong>{project.name}</strong>
                    </td>

                    <td>
                      {project.description || "-"}
                    </td>

                    <td>
                      {project.repositoryUrl ? (
                        <a
                          href={project.repositoryUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          View Repository
                        </a>
                      ) : (
                        "-"
                      )}
                    </td>

                    <td>
                      <span
                        className={`status-badge ${
                          project.status === "released"
                            ? "ready"
                            : project.status === "testing"
                              ? "attention"
                              : "development"
                        }`}
                      >
                        {project.status}
                      </span>
                    </td>

                    <td>
                      <button
                        type="button"
                        onClick={() => handleEdit(project)}
                        style={actionStyle}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(project._id)}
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
          onClick={fetchProjects}
          style={{
            ...buttonStyle,
            marginTop: "20px",
            background: "#526581"
          }}
        >
          Refresh Projects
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

export default Projects;

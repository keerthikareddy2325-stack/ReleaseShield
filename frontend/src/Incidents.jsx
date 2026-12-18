
import { useEffect, useState } from "react";

const API_URL = "http://localhost:5000/api";

const initialForm = {
  title: "",
  description: "",
  severity: "medium",
  status: "open",
  environment: "production",
  resolution: ""
};

const getHeaders = (token) => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${token}`
});

function Incidents() {
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState("");
  const [incidents, setIncidents] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const token = localStorage.getItem("releaseShieldToken");

  // FETCH PROJECTS
  useEffect(() => {
    let active = true;

    Promise.resolve()
      .then(() =>
        fetch(`${API_URL}/projects`, {
          headers: getHeaders(token)
        })
      )
      .then(async (response) => {
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to fetch projects.");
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
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message);
        }
      });

    return () => {
      active = false;
    };
  }, [token]);

  // FETCH INCIDENTS WHEN PROJECT CHANGES
  useEffect(() => {
    let active = true;

    if (!selectedProject) {
      Promise.resolve().then(() => {
        if (active) {
          setIncidents([]);
          setLoading(false);
        }
      });

      return () => {
        active = false;
      };
    }

    Promise.resolve()
      .then(async () => {
        if (!active) return null;

        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_URL}/incidents/project/${selectedProject}`,
          {
            headers: getHeaders(token)
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to fetch incidents.");
        }

        return data;
      })
      .then((data) => {
        if (!active || data === null) return;

        setIncidents(
          Array.isArray(data)
            ? data
            : data.incidents || []
        );
      })
      .catch((err) => {
        if (active) {
          setError(err.message);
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
  }, [selectedProject, token]);

  // REFRESH INCIDENTS
  const fetchIncidents = async (projectId = selectedProject) => {
    if (!projectId) {
      setIncidents([]);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/incidents/project/${projectId}`,
        {
          headers: getHeaders(token)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch incidents.");
      }

      setIncidents(
        Array.isArray(data)
          ? data
          : data.incidents || []
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
  };

  // CREATE / UPDATE INCIDENT
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedProject) {
      setError("Please select a project.");
      return;
    }

    if (!form.title.trim()) {
      setError("Incident title is required.");
      return;
    }

    try {
      setError("");
      setMessage("");

      const isEditing = Boolean(editingId);

      const url = isEditing
        ? `${API_URL}/incidents/${editingId}`
        : `${API_URL}/incidents`;

      const method = isEditing ? "PUT" : "POST";

      const payload = isEditing
        ? form
        : {
            project: selectedProject,
            title: form.title,
            description: form.description,
            severity: form.severity,
            environment: form.environment
          };

      const response = await fetch(url, {
        method,
        headers: getHeaders(token),
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save incident.");
      }

      setMessage(
        isEditing
          ? "Incident updated successfully."
          : "Incident created successfully."
      );

      resetForm();
      await fetchIncidents();
    } catch (err) {
      setError(err.message);
    }
  };

  // EDIT INCIDENT
  const handleEdit = (incident) => {
    setEditingId(incident._id);

    setForm({
      title: incident.title || "",
      description: incident.description || "",
      severity: incident.severity || "medium",
      status: incident.status || "open",
      environment: incident.environment || "production",
      resolution: incident.resolution || ""
    });

    setMessage("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  // DELETE INCIDENT
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this incident?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      const response = await fetch(
        `${API_URL}/incidents/${id}`,
        {
          method: "DELETE",
          headers: getHeaders(token)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete incident.");
      }

      setMessage("Incident deleted successfully.");

      if (editingId === id) {
        resetForm();
      }

      await fetchIncidents();
    } catch (err) {
      setError(err.message);
    }
  };

  // UPDATE INCIDENT STATUS
  const handleStatusUpdate = async (incident, newStatus) => {
    try {
      setError("");
      setMessage("");

      const updatedIncident = {
        title: incident.title,
        description: incident.description,
        severity: incident.severity,
        status: newStatus,
        environment: incident.environment,
        resolution: incident.resolution || ""
      };

      const response = await fetch(
        `${API_URL}/incidents/${incident._id}`,
        {
          method: "PUT",
          headers: getHeaders(token),
          body: JSON.stringify(updatedIncident)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update incident.");
      }

      setMessage("Incident status updated successfully.");
      await fetchIncidents();
    } catch (err) {
      setError(err.message);
    }
  };

  // BADGE STYLES
  const getBadgeStyle = (value) => {
    const styles = {
      critical: { background: "#fee2e2", color: "#b91c1c" },
      high: { background: "#ffedd5", color: "#c2410c" },
      medium: { background: "#fef3c7", color: "#92400e" },
      low: { background: "#dcfce7", color: "#166534" },
      open: { background: "#fee2e2", color: "#b91c1c" },
      "in-progress": { background: "#dbeafe", color: "#1d4ed8" },
      resolved: { background: "#dcfce7", color: "#166534" }
    };

    return {
      display: "inline-block",
      padding: "5px 10px",
      borderRadius: "20px",
      fontSize: "12px",
      fontWeight: "600",
      ...(styles[value] || {
        background: "#f1f5f9",
        color: "#475569"
      })
    };
  };

  const inputStyle = {
    width: "100%",
    padding: "11px 12px",
    border: "1px solid #d1d5db",
    borderRadius: "7px",
    fontSize: "14px",
    boxSizing: "border-box",
    background: "#fff"
  };

  const labelStyle = {
    display: "block",
    marginBottom: "7px",
    fontSize: "13px",
    fontWeight: "600",
    color: "#374151"
  };

  const buttonStyle = {
    padding: "10px 17px",
    border: "none",
    borderRadius: "7px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "13px"
  };

  const total = incidents.length;

  const openCount = incidents.filter(
    (item) => item.status === "open"
  ).length;

  const progressCount = incidents.filter(
    (item) => item.status === "in-progress"
  ).length;

  const resolvedCount = incidents.filter(
    (item) => item.status === "resolved"
  ).length;

  return (
    <div style={{ padding: "25px", color: "#1e293b" }}>
      <div style={{ marginBottom: "24px" }}>
        <h2 style={{ margin: "0 0 7px", fontSize: "25px" }}>
          Incident Management
        </h2>

        <p style={{ margin: 0, color: "#64748b", fontSize: "14px" }}>
          Track, manage, and resolve software incidents across your projects.
        </p>
      </div>

      {error && (
        <div style={{
          padding: "12px",
          marginBottom: "15px",
          borderRadius: "7px",
          background: "#fee2e2",
          color: "#991b1b"
        }}>
          {error}
        </div>
      )}

      {message && (
        <div style={{
          padding: "12px",
          marginBottom: "15px",
          borderRadius: "7px",
          background: "#dcfce7",
          color: "#166534"
        }}>
          {message}
        </div>
      )}

      <div style={{
        background: "#fff",
        padding: "20px",
        borderRadius: "10px",
        marginBottom: "22px",
        border: "1px solid #e2e8f0"
      }}>
        <label style={labelStyle}>Select Project</label>

        <select
          value={selectedProject}
          onChange={(e) => setSelectedProject(e.target.value)}
          style={{ ...inputStyle, maxWidth: "400px" }}
        >
          {projects.length === 0 && (
            <option value="">No projects available</option>
          )}

          {projects.map((project) => (
            <option key={project._id} value={project._id}>
              {project.name}
            </option>
          ))}
        </select>
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
        gap: "15px",
        marginBottom: "22px"
      }}>
        {[
          ["Total Incidents", total, "#eff6ff", "#1d4ed8"],
          ["Open", openCount, "#fee2e2", "#b91c1c"],
          ["In Progress", progressCount, "#dbeafe", "#1d4ed8"],
          ["Resolved", resolvedCount, "#dcfce7", "#166534"]
        ].map(([title, value, background, color]) => (
          <div
            key={title}
            style={{
              background,
              border: "1px solid #e2e8f0",
              borderRadius: "10px",
              padding: "18px"
            }}
          >
            <p style={{
              margin: "0 0 10px",
              color: "#64748b",
              fontSize: "13px"
            }}>
              {title}
            </p>

            <h2 style={{
              margin: 0,
              fontSize: "27px",
              color
            }}>
              {value}
            </h2>
          </div>
        ))}
      </div>

      <div style={{
        background: "#fff",
        padding: "22px",
        border: "1px solid #e2e8f0",
        borderRadius: "10px",
        marginBottom: "25px"
      }}>
        <h3 style={{ marginTop: 0, marginBottom: "20px" }}>
          {editingId ? "Edit Incident" : "Report New Incident"}
        </h3>

        <form onSubmit={handleSubmit}>
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "16px"
          }}>
            <div>
              <label style={labelStyle}>Incident Title *</label>

              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Enter incident title"
                style={inputStyle}
                required
              />
            </div>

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

            {editingId && (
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
            )}
          </div>

          <div style={{ marginTop: "16px" }}>
            <label style={labelStyle}>Description</label>

            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Describe the incident..."
              rows="3"
              style={{ ...inputStyle, resize: "vertical" }}
            />
          </div>

          {editingId && (
            <div style={{ marginTop: "16px" }}>
              <label style={labelStyle}>Resolution Details</label>

              <textarea
                name="resolution"
                value={form.resolution}
                onChange={handleChange}
                placeholder="Describe how the incident was resolved..."
                rows="3"
                style={{ ...inputStyle, resize: "vertical" }}
              />
            </div>
          )}

          <div style={{
            display: "flex",
            gap: "10px",
            marginTop: "18px"
          }}>
            <button
              type="submit"
              disabled={!selectedProject}
              style={{
                ...buttonStyle,
                background: "#2563eb",
                color: "#fff",
                opacity: selectedProject ? 1 : 0.5
              }}
            >
              {editingId ? "Update Incident" : "Report Incident"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                style={{
                  ...buttonStyle,
                  background: "#e2e8f0",
                  color: "#334155"
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div style={{
        background: "#fff",
        padding: "22px",
        border: "1px solid #e2e8f0",
        borderRadius: "10px"
      }}>
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "12px",
          flexWrap: "wrap",
          marginBottom: "18px"
        }}>
          <div>
            <h3 style={{ margin: "0 0 5px" }}>All Incidents</h3>

            <p style={{
              margin: 0,
              color: "#64748b",
              fontSize: "13px"
            }}>
              View and manage reported incidents.
            </p>
          </div>

          <button
            onClick={() => fetchIncidents()}
            style={{
              ...buttonStyle,
              background: "#eff6ff",
              color: "#1d4ed8"
            }}
          >
            Refresh Incidents
          </button>
        </div>

        {loading ? (
          <p>Loading incidents...</p>
        ) : incidents.length === 0 ? (
          <div style={{
            padding: "35px 15px",
            textAlign: "center",
            color: "#64748b"
          }}>
            <h3 style={{ color: "#334155" }}>No incidents found</h3>
            <p>Report a new incident using the form above.</p>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{
              width: "100%",
              borderCollapse: "collapse",
              minWidth: "850px"
            }}>
              <thead>
                <tr style={{ background: "#f8fafc" }}>
                  {[
                    "Incident",
                    "Severity",
                    "Environment",
                    "Status",
                    "Actions"
                  ].map((heading) => (
                    <th
                      key={heading}
                      style={{
                        padding: "13px",
                        textAlign: "left",
                        fontSize: "12px",
                        color: "#475569",
                        borderBottom: "1px solid #e2e8f0"
                      }}
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {incidents.map((incident) => (
                  <tr key={incident._id}>
                    <td style={{
                      padding: "14px",
                      borderBottom: "1px solid #e2e8f0",
                      maxWidth: "280px"
                    }}>
                      <strong>{incident.title}</strong>

                      <p style={{
                        margin: "5px 0 0",
                        color: "#64748b",
                        fontSize: "12px"
                      }}>
                        {incident.description || "No description"}
                      </p>

                      {incident.resolution && (
                        <p style={{
                          margin: "6px 0 0",
                          color: "#166534",
                          fontSize: "12px"
                        }}>
                          Resolution: {incident.resolution}
                        </p>
                      )}
                    </td>

                    <td style={{
                      padding: "14px",
                      borderBottom: "1px solid #e2e8f0"
                    }}>
                      <span style={getBadgeStyle(incident.severity)}>
                        {incident.severity}
                      </span>
                    </td>

                    <td style={{
                      padding: "14px",
                      borderBottom: "1px solid #e2e8f0"
                    }}>
                      {incident.environment}
                    </td>

                    <td style={{
                      padding: "14px",
                      borderBottom: "1px solid #e2e8f0"
                    }}>
                      <span style={getBadgeStyle(incident.status)}>
                        {incident.status}
                      </span>
                    </td>

                    <td style={{
                      padding: "14px",
                      borderBottom: "1px solid #e2e8f0"
                    }}>
                      <div style={{
                        display: "flex",
                        gap: "7px",
                        flexWrap: "wrap"
                      }}>
                        {incident.status !== "resolved" && (
                          <button
                            onClick={() =>
                              handleStatusUpdate(incident, "resolved")
                            }
                            style={{
                              ...buttonStyle,
                              padding: "7px 10px",
                              background: "#dcfce7",
                              color: "#166534"
                            }}
                          >
                            Resolve
                          </button>
                        )}

                        <button
                          onClick={() => handleEdit(incident)}
                          style={{
                            ...buttonStyle,
                            padding: "7px 10px",
                            background: "#dbeafe",
                            color: "#1d4ed8"
                          }}
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => handleDelete(incident._id)}
                          style={{
                            ...buttonStyle,
                            padding: "7px 10px",
                            background: "#fee2e2",
                            color: "#b91c1c"
                          }}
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
      </div>
    </div>
  );
}

export default Incidents;

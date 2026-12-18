
import { useCallback, useEffect, useState } from "react";

const API_URL = "http://localhost:5000/api";

function Checklists() {
  const [projects, setProjects] = useState([]);
  const [checklists, setChecklists] = useState([]);
  const [selectedProject, setSelectedProject] = useState("");
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "Security",
    completed: false
  });

  const getHeaders = useCallback(() => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("releaseShieldToken")}`
  }), []);

  // API REQUEST: FETCH PROJECTS
  const requestProjects = useCallback(async () => {
    const response = await fetch(`${API_URL}/projects`, {
      headers: getHeaders()
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to load projects.");
    }

    return Array.isArray(data) ? data : data.projects || [];
  }, [getHeaders]);

  // API REQUEST: FETCH CHECKLISTS
  const requestChecklists = useCallback(async (projectId) => {
    const response = await fetch(
      `${API_URL}/checklists/project/${projectId}`,
      { headers: getHeaders() }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to load checklist items.");
    }

    return Array.isArray(data) ? data : data.checklistItems || [];
  }, [getHeaders]);

  // FETCH PROJECTS ON PAGE LOAD
  useEffect(() => {
    let active = true;

    requestProjects()
      .then((projectList) => {
        if (!active) return;

        setProjects(projectList);

        if (projectList.length > 0) {
          setSelectedProject((current) =>
            current || projectList[0]._id
          );
        } else {
          setChecklists([]);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message);
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [requestProjects]);

  // FETCH CHECKLISTS WHEN PROJECT CHANGES
  useEffect(() => {
    if (!selectedProject) return;

    let active = true;

    requestChecklists(selectedProject)
      .then((items) => {
        if (!active) return;
        setChecklists(items);
        setError("");
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message);
        setChecklists([]);
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedProject, requestChecklists]);

  // REUSABLE CHECKLIST REFRESH
  const fetchChecklists = async () => {
    if (!selectedProject) return;

    setLoading(true);

    try {
      const items = await requestChecklists(selectedProject);
      setChecklists(items);
      setError("");
    } catch (err) {
      setError(err.message);
      setChecklists([]);
    } finally {
      setLoading(false);
    }
  };

  // FORM INPUT CHANGE
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  // RESET FORM
  const resetForm = () => {
    setForm({
      title: "",
      description: "",
      category: "Security",
      completed: false
    });

    setEditingId(null);
  };

  // ADD / UPDATE CHECKLIST ITEM
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!form.title.trim()) {
      setError("Please enter a checklist title.");
      return;
    }

    if (!selectedProject) {
      setError("Please select a project.");
      return;
    }

    try {
      const url = editingId
        ? `${API_URL}/checklists/${editingId}`
        : `${API_URL}/checklists`;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: getHeaders(),
        body: JSON.stringify({
          ...form,
          title: form.title.trim(),
          project: selectedProject
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save checklist item.");
      }

      setMessage(
        editingId
          ? "Checklist item updated successfully."
          : "Checklist item added successfully."
      );

      resetForm();
      await fetchChecklists();
    } catch (err) {
      setError(err.message);
    }
  };

  // EDIT CHECKLIST ITEM
  const handleEdit = (item) => {
    setEditingId(item._id);

    setForm({
      title: item.title || "",
      description: item.description || "",
      category: item.category || "Security",
      completed: Boolean(item.completed)
    });

    setError("");
    setMessage("");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  // TOGGLE CHECKLIST STATUS
  const handleToggle = async (item) => {
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/checklists/${item._id}`,
        {
          method: "PUT",
          headers: getHeaders(),
          body: JSON.stringify({
            completed: !item.completed
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update checklist status.");
      }

      setMessage("Checklist status updated successfully.");
      await fetchChecklists();
    } catch (err) {
      setError(err.message);
    }
  };

  // DELETE CHECKLIST ITEM
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this checklist item?")) {
      return;
    }

    setError("");
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/checklists/${id}`, {
        method: "DELETE",
        headers: getHeaders()
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete checklist item.");
      }

      if (editingId === id) {
        resetForm();
      }

      setMessage("Checklist item deleted successfully.");
      await fetchChecklists();
    } catch (err) {
      setError(err.message);
    }
  };

  // SUMMARY COUNTS
  const completedCount = checklists.filter(
    (item) => item.completed
  ).length;

  const pendingCount = checklists.length - completedCount;

  return (
    <div className="data-page checklist-page">

      {/* PAGE HEADING */}
      <div className="page-heading checklist-heading">
        <div>
          <h2>Security Checklist</h2>
          <p>Track important security and release readiness checks.</p>
        </div>

        <button
          type="button"
          className="refresh-btn"
          onClick={fetchChecklists}
          disabled={!selectedProject || loading}
        >
          {loading ? "Refreshing..." : "Refresh Checklist"}
        </button>
      </div>

      {error && (
        <div className="checklist-alert checklist-error">
          {error}
        </div>
      )}

      {message && (
        <div className="checklist-alert checklist-success">
          {message}
        </div>
      )}

      {/* SUMMARY */}
      <div className="checklist-summary">
        <div className="checklist-stat">
          <span>Total Items</span>
          <strong>{checklists.length}</strong>
        </div>

        <div className="checklist-stat">
          <span>Completed</span>
          <strong>{completedCount}</strong>
        </div>

        <div className="checklist-stat">
          <span>Pending</span>
          <strong>{pendingCount}</strong>
        </div>
      </div>

      {/* ADD / EDIT FORM */}
      <section className="data-section checklist-form-section">
        <div className="section-heading">
          <div>
            <h2>
              {editingId ? "Edit Checklist Item" : "Add Checklist Item"}
            </h2>
            <p>
              Add and manage security checks for your project.
            </p>
          </div>
        </div>

        {projects.length === 0 ? (
          <p>No projects available. Create a project first.</p>
        ) : (
          <form onSubmit={handleSubmit} className="checklist-form">

            <div className="checklist-field">
              <label htmlFor="checklist-project">Select Project</label>
              <select
                id="checklist-project"
                value={selectedProject}
                onChange={(e) => {
                  resetForm();
                  setSelectedProject(e.target.value);
                  setMessage("");
                  setError("");
                  setLoading(true);
                }}
                required
              >
                {projects.map((project) => (
                  <option key={project._id} value={project._id}>
                    {project.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="checklist-field">
              <label htmlFor="checklist-title">Checklist Title *</label>
              <input
                id="checklist-title"
                type="text"
                name="title"
                placeholder="Example: Verify authentication security"
                value={form.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="checklist-field">
              <label htmlFor="checklist-description">Description</label>
              <textarea
                id="checklist-description"
                name="description"
                placeholder="Enter checklist details"
                value={form.description}
                onChange={handleChange}
                rows="3"
              />
            </div>

            <div className="checklist-field">
              <label htmlFor="checklist-category">Category</label>
              <select
                id="checklist-category"
                name="category"
                value={form.category}
                onChange={handleChange}
              >
                <option value="Security">Security</option>
                <option value="Testing">Testing</option>
                <option value="Deployment">Deployment</option>
                <option value="Code Quality">Code Quality</option>
                <option value="Documentation">Documentation</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <label className="checklist-checkbox">
              <input
                type="checkbox"
                name="completed"
                checked={form.completed}
                onChange={handleChange}
              />
              Mark as completed
            </label>

            <div className="checklist-form-actions">
              <button type="submit" className="checklist-primary-btn">
                {editingId ? "Update Checklist Item" : "Add Checklist Item"}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="checklist-cancel-btn"
                  onClick={resetForm}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        )}
      </section>

      {/* ALL CHECKLIST ITEMS */}
      <section className="data-section checklist-list-section">
        <div className="section-heading">
          <div>
            <h2>All Checklist Items</h2>
            <p>View and manage the security checklist for your project.</p>
          </div>

          <span className="count-label">
            {checklists.length} Item(s)
          </span>
        </div>

        {loading ? (
          <p>Loading checklist items...</p>
        ) : checklists.length === 0 ? (
          <p>No checklist items found for this project.</p>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Checklist Item</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {checklists.map((item) => (
                  <tr key={item._id}>
                    <td>
                      <strong>{item.title}</strong>
                      <div className="checklist-description">
                        {item.description || "-"}
                      </div>
                    </td>

                    <td>{item.category}</td>

                    <td>
                      <span
                        className={`checklist-status ${
                          item.completed ? "completed" : "pending"
                        }`}
                      >
                        {item.completed ? "Completed" : "Pending"}
                      </span>
                    </td>

                    <td>
                      <div className="checklist-actions">
                        <button
                          type="button"
                          onClick={() => handleToggle(item)}
                        >
                          {item.completed ? "Mark Pending" : "Complete"}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleEdit(item)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(item._id)}
                          className="delete"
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
      </section>

      {/* PAGE-SPECIFIC STYLES */}
      <style>{`
        .checklist-page {
          font-size: 14px;
          color: #27364b;
        }

        .checklist-page h2 {
          font-size: 20px;
          font-weight: 600;
          margin: 0 0 7px;
        }

        .checklist-page p {
          font-size: 14px;
          line-height: 1.5;
          color: #718096;
        }

        .checklist-page label {
          font-size: 14px;
          font-weight: 600;
          color: #27364b;
        }

        .checklist-page .data-section {
          margin-top: 25px;
        }

        .checklist-page .checklist-form-section,
        .checklist-page .checklist-list-section {
          background: #ffffff;
          padding: 25px;
          border-radius: 12px;
        }

        .checklist-summary {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 16px;
          margin: 20px 0;
        }

        .checklist-stat {
          background: #ffffff;
          border: 1px solid #e5e7eb;
          border-radius: 10px;
          padding: 18px;
          text-align: center;
        }

        .checklist-stat span {
          display: block;
          color: #718096;
          font-size: 14px;
        }

        .checklist-stat strong {
          display: block;
          font-size: 22px;
          font-weight: 600;
          margin-top: 8px;
          color: #172554;
        }

        .checklist-form {
          display: grid;
          gap: 17px;
          width: 100%;
        }

        .checklist-field {
          display: grid;
          gap: 7px;
          width: 100%;
        }

        .checklist-field input,
        .checklist-field select,
        .checklist-field textarea {
          display: block;
          width: 100%;
          padding: 12px;
          border: 1px solid #d9e0eb;
          border-radius: 7px;
          font-size: 14px;
          font-family: inherit;
          font-weight: 400;
          color: #27364b;
          background: #ffffff;
          box-sizing: border-box;
        }

        .checklist-field textarea {
          min-height: 90px;
          resize: vertical;
        }

        .checklist-field input:focus,
        .checklist-field select:focus,
        .checklist-field textarea:focus {
          outline: none;
          border-color: #173c70;
          box-shadow: 0 0 0 2px rgba(23, 60, 112, 0.1);
        }

        .checklist-checkbox {
          display: flex;
          align-items: center;
          gap: 9px;
          width: fit-content;
          font-size: 14px;
        }

        .checklist-checkbox input {
          width: 15px;
          height: 15px;
          margin: 0;
        }

        .checklist-form-actions,
        .checklist-actions {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 8px;
        }

        .checklist-form-actions button,
        .checklist-actions button {
          padding: 9px 14px;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-size: 13px;
          font-weight: 600;
          font-family: inherit;
        }

        .checklist-primary-btn {
          background: #173c70;
          color: #ffffff;
        }

        .checklist-cancel-btn {
          background: #718096;
          color: #ffffff;
        }

        .checklist-actions button {
          background: #173c70;
          color: #ffffff;
        }

        .checklist-actions button.delete {
          background: #dc3545;
        }

        .checklist-description {
          font-size: 13px;
          color: #718096;
          margin-top: 5px;
          line-height: 1.5;
        }

        .checklist-status {
          display: inline-block;
          padding: 5px 10px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
        }

        .checklist-status.completed {
          color: #166534;
          background: #dcfce7;
        }

        .checklist-status.pending {
          color: #92400e;
          background: #fef3c7;
        }

        .checklist-alert {
          padding: 12px;
          border-radius: 7px;
          margin: 12px 0;
          font-size: 14px;
        }

        .checklist-error {
          background: #fee2e2;
          color: #991b1b;
        }

        .checklist-success {
          background: #e7f7ed;
          color: #18743a;
        }

        @media (max-width: 650px) {
          .checklist-summary {
            grid-template-columns: 1fr;
          }

          .checklist-form-section,
          .checklist-list-section {
            padding: 16px !important;
          }

          .checklist-heading {
            flex-wrap: wrap;
            gap: 12px;
          }
        }
      `}</style>
    </div>
  );
}

export default Checklists;

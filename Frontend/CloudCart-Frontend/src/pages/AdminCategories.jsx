
import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./AdminCategories.css";

const API = "http://localhost:9090/api";

function AdminCategories() {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    active: true,
  });

  const [editingId, setEditingId] = useState(null);

  const handleAuthError = useCallback((error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("userId");
      localStorage.removeItem("userName");
      localStorage.removeItem("userEmail");
      localStorage.removeItem("role");

      navigate("/login", { replace: true });
      return true;
    }

    return false;
  }, [navigate]);

  const fetchCategories = useCallback(async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    try {
      setLoading(true);

      const response = await axios.get(
        `${API}/categories`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setCategories(
        Array.isArray(response.data) ? response.data : []
      );

    } catch (error) {
      console.error("Category Error:", error);

      if (handleAuthError(error)) return;

      setMessage(
        error.response?.status === 403
          ? "You are not authorized to access categories."
          : "Unable to load categories."
      );

      setMessageType("error");

    } finally {
      setLoading(false);
    }
  }, [handleAuthError, navigate]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const resetForm = () => {
    setEditingId(null);

    setFormData({
      name: "",
      description: "",
      active: true,
    });

    setMessage("");
    setMessageType("");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));

    setMessage("");
    setMessageType("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    const name = formData.name.trim();
    const description = formData.description.trim();

    if (!name) {
      setMessage("Category name cannot be empty.");
      setMessageType("error");
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    try {
      setSaving(true);
      setMessage("");

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      if (editingId !== null) {
        await axios.put(
          `${API}/categories/${editingId}`,
          {
            name,
            description,
            active: formData.active,
          },
          { headers }
        );

        setMessage("Category updated successfully!");
      } else {
        await axios.post(
          `${API}/categories`,
          {
            name,
            description,
            active: true,
          },
          { headers }
        );

        setMessage("Category added successfully!");
      }

      setMessageType("success");
      setEditingId(null);

      setFormData({
        name: "",
        description: "",
        active: true,
      });

      await fetchCategories();

    } catch (error) {
      console.error(
        "Save Category Error:",
        error.response?.data || error
      );

      if (handleAuthError(error)) return;

      setMessage(
        error.response?.data?.message ||
        (error.response?.status === 403
          ? "You are not authorized to save categories."
          : "Unable to save category.")
      );

      setMessageType("error");

    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (category) => {
    setEditingId(category.id);

    setFormData({
      name: category.name || "",
      description: category.description || "",
      active: category.active ?? true,
    });

    setMessage("");
    setMessageType("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleStatus = async (category) => {
    if (actionLoading !== null) return;

    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    try {
      setActionLoading(category.id);
      setMessage("");

      await axios.patch(
        `${API}/categories/${category.id}/status`,
        null,
        {
          params: {
            active: !category.active,
          },
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setMessage("Category status updated successfully!");
      setMessageType("success");

      await fetchCategories();

    } catch (error) {
      console.error("Status Error:", error);

      if (handleAuthError(error)) return;

      setMessage(
        error.response?.status === 403
          ? "You are not authorized to change category status."
          : "Unable to update category status."
      );

      setMessageType("error");

    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (id) => {
    if (actionLoading !== null) return;

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this category?"
    );

    if (!confirmDelete) return;

    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    try {
      setActionLoading(id);
      setMessage("");

      await axios.delete(
        `${API}/categories/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (editingId === id) {
        setEditingId(null);

        setFormData({
          name: "",
          description: "",
          active: true,
        });
      }

      setMessage("Category deleted successfully!");
      setMessageType("success");

      await fetchCategories();

    } catch (error) {
      console.error("Delete Error:", error);

      if (handleAuthError(error)) return;

      setMessage(
        error.response?.data?.message ||
        (error.response?.status === 403
          ? "You are not authorized to delete categories."
          : "Unable to delete category. It may be linked to existing products.")
      );

      setMessageType("error");

    } finally {
      setActionLoading(null);
    }
  };

  const filteredCategories = categories.filter(category => {
    const matchesSearch = category.name
      ?.toLowerCase()
      .includes(search.trim().toLowerCase());

    const matchesFilter =
      filter === "ALL" ||
      (filter === "ACTIVE" && category.active) ||
      (filter === "INACTIVE" && !category.active);

    return matchesSearch && matchesFilter;
  });

  const activeCount = categories.filter(
    category => category.active
  ).length;

  const inactiveCount = categories.filter(
    category => !category.active
  ).length;

  if (loading) {
    return (
      <div className="category-message">
        Loading Categories...
      </div>
    );
  }

  return (
    <div className="admin-categories-page">
      <div className="categories-header">
        <div>
          <h1>Category Management</h1>
          <p>
            Create and manage your CloudCart product categories.
          </p>
        </div>

        <button
          type="button"
          className="category-refresh-btn"
          onClick={fetchCategories}
          disabled={loading}
        >
          ↻ Refresh
        </button>
      </div>

      <div className="category-summary">
        <div className="category-summary-card">
          <span>Total Categories</span>
          <h2>{categories.length}</h2>
        </div>

        <div className="category-summary-card">
          <span>Active Categories</span>
          <h2>{activeCount}</h2>
        </div>

        <div className="category-summary-card">
          <span>Inactive Categories</span>
          <h2>{inactiveCount}</h2>
        </div>
      </div>

      <div className="category-form-container">
        <h2>
          {editingId !== null
            ? "Edit Category"
            : "Add New Category"}
        </h2>

        <form
          onSubmit={handleSubmit}
          className="category-form"
        >
          <div className="category-form-group">
            <label htmlFor="category-name">
              Category Name
            </label>

            <input
              id="category-name"
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter category name"
              maxLength="150"
              required
            />
          </div>

          <div className="category-form-group">
            <label htmlFor="category-description">
              Description
            </label>

            <textarea
              id="category-description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Enter category description"
              rows="4"
            />
          </div>

          {editingId !== null && (
            <div className="category-form-group">
              <label htmlFor="category-active">
                Category Status
              </label>

              <select
                id="category-active"
                name="active"
                value={String(formData.active)}
                onChange={(e) =>
                  setFormData(prev => ({
                    ...prev,
                    active: e.target.value === "true",
                  }))
                }
              >
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
            </div>
          )}

          <div className="category-form-actions">
            <button
              type="submit"
              className="category-save-btn"
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : editingId !== null
                  ? "Update Category"
                  : "+ Add Category"}
            </button>

            {editingId !== null && (
              <button
                type="button"
                className="category-cancel-btn"
                onClick={resetForm}
                disabled={saving}
              >
                Cancel
              </button>
            )}
          </div>

          {message && (
            <p
              className="category-feedback"
              role="alert"
            >
              {message}
            </p>
          )}
        </form>
      </div>

      <div className="category-list-section">
        <div className="category-list-header">
          <h2>All Categories</h2>

          <div className="category-filters">
            <input
              type="text"
              placeholder="Search categories..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="ALL">All Categories</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>
        </div>

        <div className="category-table-wrapper">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Category Name</th>
                <th>Description</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredCategories.length === 0 ? (
                <tr>
                  <td colSpan="5" className="category-empty">
                    No matching categories found.
                  </td>
                </tr>
              ) : (
                filteredCategories.map(category => (
                  <tr key={category.id}>
                    <td>#{category.id}</td>

                    <td className="category-name">
                      {category.name}
                    </td>

                    <td>
                      {category.description || "—"}
                    </td>

                    <td>
                      <span
                        className={`category-status ${
                          category.active
                            ? "active"
                            : "inactive"
                        }`}
                      >
                        {category.active
                          ? "Active"
                          : "Inactive"}
                      </span>
                    </td>

                    <td>
                      <div className="category-action-buttons">
                        <button
                          type="button"
                          className="category-edit-btn"
                          onClick={() => handleEdit(category)}
                          disabled={actionLoading !== null}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="category-status-btn"
                          onClick={() => handleStatus(category)}
                          disabled={actionLoading !== null}
                        >
                          {actionLoading === category.id
                            ? "Please wait..."
                            : category.active
                              ? "Deactivate"
                              : "Activate"}
                        </button>

                        <button
                          type="button"
                          className="category-delete-btn"
                          onClick={() => handleDelete(category.id)}
                          disabled={actionLoading !== null}
                        >
                          {actionLoading === category.id
                            ? "Please wait..."
                            : "Delete"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default AdminCategories;

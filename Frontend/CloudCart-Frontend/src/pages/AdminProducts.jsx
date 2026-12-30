
import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { useNavigate, useLocation } from "react-router-dom";
import "./AdminProducts.css";

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");

  const location = useLocation();
  const navigate = useNavigate();

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login", { replace: true });
        return;
      }

      const response = await axios.get(
        "http://localhost:9090/api/products",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setProducts(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error(
        "Product Error:",
        err.response?.data || err.message
      );

      const status = err.response?.status;

      if (status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("userId");
        localStorage.removeItem("userName");
        localStorage.removeItem("userEmail");
        localStorage.removeItem("role");

        navigate("/login", { replace: true });
        return;
      }

      setError(
        status === 403
          ? "Access denied. Admin role required."
          : "Unable to load products. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts, location.key]);

  const totalProducts = products.length;

  const activeProducts = products.filter(
    (product) => product.active
  ).length;

  const inactiveProducts = products.filter(
    (product) => !product.active
  ).length;

  const outOfStock = products.filter(
    (product) => Number(product.stock) <= 0
  ).length;

  const filteredProducts = products.filter((product) => {
    const matchesSearch = (product.name || "")
      .toLowerCase()
      .includes(search.trim().toLowerCase());

    const matchesFilter =
      filter === "ALL" ||
      (filter === "ACTIVE" && product.active) ||
      (filter === "INACTIVE" && !product.active) ||
      (filter === "OUT_OF_STOCK" &&
        Number(product.stock) <= 0);

    return matchesSearch && matchesFilter;
  });

  if (loading) {
    return (
      <div className="admin-products-message">
        Loading Products...
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-products-message">
        <p>{error}</p>

        <button
          type="button"
          onClick={fetchProducts}
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="admin-products-page">
      <div className="admin-products-header">
        <div>
          <h1>Product Management</h1>
          <p>Manage your CloudCart product inventory.</p>
        </div>

        <div className="admin-product-header-actions">
          <button
            type="button"
            className="admin-refresh-btn"
            onClick={fetchProducts}
            disabled={loading}
          >
            ↻ Refresh
          </button>

          <button
            type="button"
            className="admin-add-product-btn"
            onClick={() => navigate("/admin/products/add")}
          >
            + Add New Product
          </button>
        </div>
      </div>

      <div className="admin-product-summary">
        <div className="product-summary-card">
          <span>Total Products</span>
          <h2>{totalProducts}</h2>
        </div>

        <div className="product-summary-card">
          <span>Active Products</span>
          <h2>{activeProducts}</h2>
        </div>

        <div className="product-summary-card">
          <span>Inactive Products</span>
          <h2>{inactiveProducts}</h2>
        </div>

        <div className="product-summary-card">
          <span>Out of Stock</span>
          <h2>{outOfStock}</h2>
        </div>
      </div>

      <div className="admin-product-toolbar">
        <input
          type="text"
          placeholder="Search product by name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="ALL">All Products</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
          <option value="OUT_OF_STOCK">Out of Stock</option>
        </select>
      </div>

      <div className="admin-products-table">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Product Name</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {filteredProducts.length === 0 ? (
              <tr>
                <td colSpan="6" className="no-products">
                  No matching products found.
                </td>
              </tr>
            ) : (
              filteredProducts.map((product) => (
                <tr key={product.id}>
                  <td>#{product.id}</td>

                  <td className="admin-product-name">
                    {product.name}
                  </td>

                  <td>
                    ₹
                    {Number(product.price || 0).toLocaleString(
                      "en-IN",
                      {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2
                      }
                    )}
                  </td>

                  <td>{product.stock}</td>

                  <td>
                    <span
                      className={`product-status ${
                        product.active ? "active" : "inactive"
                      }`}
                    >
                      {product.active ? "Active" : "Inactive"}
                    </span>
                  </td>

                  <td>
                    <button
                      type="button"
                      className="admin-edit-product-btn"
                      onClick={() =>
                        navigate(
                          `/admin/products/edit/${product.id}`
                        )
                      }
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AdminProducts;

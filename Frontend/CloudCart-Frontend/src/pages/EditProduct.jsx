
import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import "./EditProduct.css";

const API = "http://localhost:9090/api";

function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    stock: "",
    imageUrl: "",
    categoryId: "",
    active: true
  });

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

  const fetchData = useCallback(async () => {
    if (!/^\d+$/.test(id || "") || Number(id) <= 0) {
      setMessage("Invalid product ID.");
      setMessageType("error");
      setLoading(false);
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      const headers = {
        Authorization: `Bearer ${token}`
      };

      const [productResponse, categoryResponse] =
        await Promise.all([
          axios.get(`${API}/products/${id}`, { headers }),
          axios.get(`${API}/categories`, { headers })
        ]);

      const product = productResponse.data;

      if (!product || !product.id) {
        setMessage("Product not found.");
        setMessageType("error");
        return;
      }

      const categoryData = Array.isArray(categoryResponse.data)
        ? categoryResponse.data
        : [];

      const availableCategories = categoryData.filter(
        category =>
          category.active === true ||
          Number(category.id) === Number(product.category?.id)
      );

      setCategories(availableCategories);

      setFormData({
        name: product.name || "",
        description: product.description || "",
        price: product.price ?? "",
        stock: product.stock ?? "",
        imageUrl: product.imageUrl || "",
        categoryId: product.category?.id
          ? String(product.category.id)
          : "",
        active: product.active ?? true
      });

    } catch (error) {
      console.error("Fetch Product Error:", error);

      if (handleAuthError(error)) return;

      setMessage(
        error.response?.status === 403
          ? "You are not authorized to access this product."
          : error.response?.data?.message ||
            "Unable to load product details."
      );

      setMessageType("error");

    } finally {
      setLoading(false);
    }
  }, [id, navigate, handleAuthError]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    setMessage("");
    setMessageType("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    const name = formData.name.trim();
    const description = formData.description.trim();
    const price = Number(formData.price);
    const stock = Number(formData.stock);
    const categoryId = Number(formData.categoryId);

    if (!name) {
      setMessage("Product name cannot be empty.");
      setMessageType("error");
      return;
    }

    if (!description) {
      setMessage("Product description cannot be empty.");
      setMessageType("error");
      return;
    }

    if (!Number.isFinite(price) || price <= 0) {
      setMessage("Please enter a valid product price.");
      setMessageType("error");
      return;
    }

    if (!Number.isInteger(stock) || stock < 0) {
      setMessage("Stock must be a valid whole number.");
      setMessageType("error");
      return;
    }

    const selectedCategory = categories.find(
      category => Number(category.id) === categoryId
    );

    if (!selectedCategory) {
      setMessage("Please select a valid category.");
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

      const productData = {
        name,
        description,
        price,
        stock,
        imageUrl: formData.imageUrl.trim(),
        active: formData.active,
        category: {
          id: categoryId
        }
      };

      await axios.put(
        `${API}/products/${id}`,
        productData,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setMessage("Product updated successfully!");
      setMessageType("success");

      setTimeout(() => {
        navigate("/admin/products");
      }, 1000);

    } catch (error) {
      console.error(
        "Update Product Error:",
        error.response?.data || error
      );

      if (handleAuthError(error)) return;

      setMessage(
        error.response?.data?.message ||
        (error.response?.status === 403
          ? "You are not authorized to update products."
          : "Unable to update product. Please check the details.")
      );

      setMessageType("error");

    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <h2>Loading Product...</h2>;
  }

  return (
    <div className="add-product-page">
      <h1>Edit Product</h1>
      <p>Update your CloudCart product details</p>

      <form
        onSubmit={handleSubmit}
        className="add-product-form"
      >
        <label htmlFor="product-name">Product Name</label>

        <input
          id="product-name"
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="Enter product name"
          maxLength="150"
          required
        />

        <label htmlFor="product-description">Description</label>

        <textarea
          id="product-description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Enter product description"
          required
        />

        <label htmlFor="product-price">Price (₹)</label>

        <input
          id="product-price"
          type="number"
          name="price"
          value={formData.price}
          onChange={handleChange}
          min="0.01"
          step="0.01"
          required
        />

        <label htmlFor="product-stock">Stock</label>

        <input
          id="product-stock"
          type="number"
          name="stock"
          value={formData.stock}
          onChange={handleChange}
          min="0"
          step="1"
          required
        />

        <label htmlFor="product-image">Image URL</label>

        <input
          id="product-image"
          type="url"
          name="imageUrl"
          value={formData.imageUrl}
          onChange={handleChange}
          placeholder="Enter product image URL"
        />

        <label htmlFor="product-category">Category</label>

        <select
          id="product-category"
          name="categoryId"
          value={formData.categoryId}
          onChange={handleChange}
          required
          disabled={categories.length === 0}
        >
          <option value="">Select Category</option>

          {categories.map(category => (
            <option
              key={category.id}
              value={category.id}
            >
              {category.name}
              {category.active === false
                ? " (Inactive - Current)"
                : ""}
            </option>
          ))}
        </select>

        <label htmlFor="product-status">Status</label>

        <select
          id="product-status"
          name="active"
          value={String(formData.active)}
          onChange={(e) =>
            setFormData(prev => ({
              ...prev,
              active: e.target.value === "true"
            }))
          }
        >
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>

        <button
          type="submit"
          disabled={saving || categories.length === 0}
        >
          {saving ? "Updating..." : "Update Product"}
        </button>

        {message && (
          <p
            className={
              messageType === "success"
                ? "success-message"
                : "error-message"
            }
            role="alert"
          >
            {message}
          </p>
        )}
      </form>
    </div>
  );
}

export default EditProduct;

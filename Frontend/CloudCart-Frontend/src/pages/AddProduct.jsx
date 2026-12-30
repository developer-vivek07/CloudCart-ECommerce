
import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const API = "http://localhost:9090/api";

function AddProduct() {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [categoryLoading, setCategoryLoading] = useState(true);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    stock: "",
    imageUrl: "",
    categoryId: ""
  });

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(false);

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
      setCategoryLoading(true);

      const response = await axios.get(
        `${API}/categories`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const categoryData = Array.isArray(response.data)
        ? response.data
        : [];

      const activeCategories = categoryData.filter(
        category => category.active === true
      );

      setCategories(activeCategories);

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
      setCategoryLoading(false);
    }
  }, [handleAuthError, navigate]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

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

    if (loading) return;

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
      setLoading(true);
      setMessage("");

      const productData = {
        name,
        description,
        price,
        stock,
        imageUrl: formData.imageUrl.trim(),
        active: true,
        category: {
          id: categoryId
        }
      };

      await axios.post(
        `${API}/products`,
        productData,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setMessage("Product added successfully!");
      setMessageType("success");

      setFormData({
        name: "",
        description: "",
        price: "",
        stock: "",
        imageUrl: "",
        categoryId: ""
      });

    } catch (error) {
      console.error(
        "Add Product Error:",
        error.response?.data || error
      );

      if (handleAuthError(error)) return;

      setMessage(
        error.response?.data?.message ||
        (error.response?.status === 403
          ? "You are not authorized to add products."
          : "Unable to add product. Please check the details.")
      );

      setMessageType("error");

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-product-page">
      <h1>Add New Product</h1>
      <p>Create a new product for CloudCart</p>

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
          placeholder="Enter price"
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
          placeholder="Enter available stock"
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
          disabled={
            categoryLoading ||
            categories.length === 0
          }
        >
          <option value="">
            {categoryLoading
              ? "Loading categories..."
              : categories.length === 0
                ? "No active categories available"
                : "Select Category"}
          </option>

          {categories.map(category => (
            <option
              key={category.id}
              value={category.id}
            >
              {category.name}
            </option>
          ))}
        </select>

        <button
          type="submit"
          disabled={
            loading ||
            categoryLoading ||
            categories.length === 0
          }
        >
          {loading ? "Adding Product..." : "Add Product"}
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

export default AddProduct;

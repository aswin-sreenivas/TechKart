import React, { useEffect, useState } from "react";
import axios from "axios";

function ViewProducts() {
  const API = "http://localhost:3000/products";

  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);

  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    price: "",
    category: "Mobiles",
    brand: "",
    image: ""
  });

  // Fetch Products
  useEffect(() => {
    fetchProducts();
  }, []);

  async function fetchProducts() {
    try {
      const response = await axios.get(API);
      setProducts(response.data);
    } catch (error) {
      console.log("Error fetching products:", error);
    } finally {
      setLoading(false);
    }
  }

  // Handle Input
  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  }

  // Open Add Form
  function handleAdd() {
    setEditingProduct(null);

    setFormData({
      title: "",
      price: "",
      category: "Mobiles",
      brand: "",
      image: ""
    });

    setShowForm(true);
  }

  // Open Edit Form
  function handleEdit(product) {
    setEditingProduct(product);

    setFormData({
      title: product.title || product.name || "",
      price: product.price ?? "",
      category: product.category || "Mobiles",
      brand: product.brand || "",
      image: product.image || ""
    });

    setShowForm(true);
  }

  // Add or Update Product
  async function handleSubmit(e) {
    e.preventDefault();

    if (!formData.title.trim() || !formData.price) {
      alert("Please enter product name and price.");
      return;
    }

    try {
      setSaving(true);

      const productData = {
        title: formData.title.trim(),
        price: Number(formData.price),
        category: formData.category,
        brand: formData.brand.trim(),
        image: formData.image.trim()
      };

      if (editingProduct) {
        // Preserve existing product fields
        const nameField =
          "name" in editingProduct && !("title" in editingProduct)
            ? "name"
            : "title";

        const updatedProduct = {
          ...editingProduct,
          ...productData
        };

        if (nameField === "name") {
          updatedProduct.name = productData.title;
          delete updatedProduct.title;
        }

        await axios.put(
          `${API}/${editingProduct.id}`,
          updatedProduct
        );

        alert("Product updated successfully!");
      } else {
        // Add Product
        await axios.post(API, productData);

        alert("Product added successfully!");
      }

      setShowForm(false);
      setEditingProduct(null);

      fetchProducts();

    } catch (error) {
      console.log(error);
      alert("Something went wrong!");
    } finally {
      setSaving(false);
    }
  }

  // Delete Product
  async function handleDelete(id) {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (confirmDelete) {
      try {
        await axios.delete(`${API}/${id}`);

        setProducts((prev) =>
          prev.filter((product) => String(product.id) !== String(id))
        );

        alert("Product deleted successfully!");

      } catch (error) {
        alert("Unable to delete product.");
      }
    }
  }

  // Filter Products
  const filteredProducts = products.filter((product) => {
    const productName = product.title || product.name || "";

    const matchesSearch = productName
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || product.category === category;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen w-full bg-slate-50 p-5 sm:p-8">

      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">

        <div>
          <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-blue-600">
            TechKart Administration
          </p>

          <h1 className="text-3xl font-bold text-slate-800">
            Manage Products
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Add, edit and manage your store products.
          </p>
        </div>

        <button
          onClick={handleAdd}
          className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          + Add Product
        </button>

      </div>

      {/* Product Count */}
      <div className="mb-6 flex items-center justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

        <div>
          <p className="text-sm text-slate-500">
            Total Products
          </p>

          <h2 className="mt-1 text-2xl font-bold text-blue-600">
            {products.length}
          </h2>
        </div>

        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-2xl">
          📦
        </div>

      </div>

      {/* Search and Category Filter */}
      <div className="mb-6 flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row">

        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 sm:w-52"
        >
          <option value="All">All Categories</option>
          <option value="Mobiles">Mobiles</option>
          <option value="Laptops">Laptops</option>
          <option value="Audio">Audio</option>
          <option value="Watches">Watches</option>
          <option value="Accessories">Accessories</option>
        </select>

      </div>

      {/* Products Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

        <div className="border-b border-slate-100 p-5">
          <h2 className="text-lg font-bold text-slate-800">
            All Products
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Showing {filteredProducts.length} products
          </p>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-500">
            Loading products...
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            No products found.
          </div>
        ) : (

          <div className="overflow-x-auto">

            <table className="w-full min-w-[850px] text-left">

              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">

                <tr>
                  <th className="px-6 py-4">Product</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Price</th>
                  <th className="px-6 py-4">Brand</th>
                  <th className="px-6 py-4 text-center">Actions</th>
                </tr>

              </thead>

              <tbody className="divide-y divide-slate-100">

                {filteredProducts.map((product) => (

                  <tr
                    key={product.id}
                    className="transition hover:bg-blue-50/40"
                  >

                    {/* Product */}
                    <td className="px-6 py-4">

                      <div className="flex items-center gap-3">

                        {product.image ? (
                          <img
                            src={product.image}
                            alt={product.title || product.name}
                            className="h-12 w-12 rounded-lg border border-slate-200 bg-slate-50 object-contain p-1"
                          />
                        ) : (
                          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-slate-100">
                            📦
                          </div>
                        )}

                        <div>
                          <p className="font-semibold text-slate-800">
                            {product.title || product.name}
                          </p>

                          <p className="text-xs text-slate-400">
                            ID: {product.id}
                          </p>
                        </div>

                      </div>

                    </td>

                    {/* Category */}
                    <td className="px-6 py-4">

                      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600">
                        {product.category}
                      </span>

                    </td>

                    {/* Price */}
                    <td className="px-6 py-4 font-semibold text-slate-700">
                      ₹{product.price}
                    </td>

                    {/* Brand */}
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {product.brand || "N/A"}
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4">

                      <div className="flex items-center justify-center gap-2">

                        <button
                          onClick={() => handleEdit(product)}
                          className="rounded-lg bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-600 transition hover:bg-blue-600 hover:text-white"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => handleDelete(product.id)}
                          className="rounded-lg bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-600 hover:text-white"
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

      {/* Add / Edit Modal */}
      {showForm && (

        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">

            {/* Modal Header */}
            <div className="mb-6 flex items-center justify-between">

              <div>
                <h2 className="text-2xl font-bold text-slate-800">
                  {editingProduct ? "Edit Product" : "Add Product"}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Enter product information below.
                </p>
              </div>

              <button
                onClick={() => setShowForm(false)}
                className="text-2xl text-slate-400 hover:text-red-500"
              >
                ×
              </button>

            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">

              {/* Product Name */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Product Name
                </label>

                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Enter product name"
                  required
                  className="w-full rounded-lg border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* Price */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Price (₹)
                </label>

                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  placeholder="Enter price"
                  min="0"
                  required
                  className="w-full rounded-lg border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* Category */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Category
                </label>

                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
                >
                  <option value="Mobiles">Mobiles</option>
                  <option value="Laptops">Laptops</option>
                  <option value="Audio">Audio</option>
                  <option value="Watches">Watches</option>
                  <option value="Accessories">Accessories</option>
                </select>
              </div>

              {/* Brand */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Brand
                </label>

                <input
                  type="text"
                  name="brand"
                  value={formData.brand}
                  onChange={handleChange}
                  placeholder="Enter brand"
                  className="w-full rounded-lg border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* Image */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Product Image URL
                </label>

                <input
                  type="text"
                  name="image"
                  value={formData.image}
                  onChange={handleChange}
                  placeholder="Enter image URL"
                  className="w-full rounded-lg border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-4">

                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="w-1/2 rounded-lg border border-slate-200 px-4 py-3 font-semibold text-slate-600 transition hover:bg-slate-100"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="w-1/2 rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving
                    ? "Saving..."
                    : editingProduct
                    ? "Update Product"
                    : "Add Product"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}

export default ViewProducts;
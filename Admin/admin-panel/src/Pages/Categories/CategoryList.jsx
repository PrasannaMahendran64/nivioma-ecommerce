
import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  Edit,
  Trash2,
  RefreshCw,
  X,
  FolderOpen,
  CheckCircle,
  XCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../../Services/productApi";

const CategoryList = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const initialForm = {
    name: "",
    description: "",
    image: "",
    isActive: true,
  };

  const [form, setForm] = useState(initialForm);

const fetchCategories = async () => {
  try {
    setLoading(true);

    const response = await getCategories();

    const list = Array.isArray(response)
      ? response
      : response.data || [];

    setCategories(list);
  } catch (err) {
    console.error("Category fetch error:", err);

    const message =
      err.response?.data?.message ||
      "Failed to load categories";

    setError(message);
    toast.error(message);
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    fetchCategories();
  }, []);

  const filteredCategories = categories.filter((category) =>
    category.name?.toLowerCase().includes(search.toLowerCase())
  );

  const openAddModal = () => {
    setEditingId(null);
    setForm(initialForm);
    setError("");
    setShowModal(true);
  };

  const openEditModal = (category) => {
    setEditingId(category._id);
    setForm({
      name: category.name || "",
      description: category.description || "",
      image: category.image || "",
      isActive: category.isActive !== false,
    });
    setError("");
    setShowModal(true);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

 const handleSubmit = async (e) => {
  e.preventDefault();
  setError("");

  if (!form.name.trim()) {
    const message = "Category name is required";
    setError(message);
    toast.error(message);
    return;
  }

  const toastId = toast.loading(
    editingId ? "Updating category..." : "Creating category..."
  );

  try {
    setSaving(true);

    if (editingId) {
      await updateCategory(editingId, form);
      toast.success("Category updated successfully!", {
        id: toastId,
      });
    } else {
      await createCategory(form);
      toast.success("Category created successfully!", {
        id: toastId,
      });
    }

    setShowModal(false);
    setForm(initialForm);
    setEditingId(null);

    await fetchCategories();
  } catch (err) {
    console.error("Save category error:", err);

    const message =
      err.response?.data?.message ||
      "Failed to save category";

    setError(message);
    toast.error(message, { id: toastId });
  } finally {
    setSaving(false);
  }
};

 const handleDelete = async (category) => {
  const confirmed = window.confirm(
    `Are you sure you want to delete "${category.name}"?`
  );

  if (!confirmed) return;

  const toastId = toast.loading("Deleting category...");

  try {
    await deleteCategory(category._id);

    toast.success("Category deleted successfully!", {
      id: toastId,
    });

    await fetchCategories();
  } catch (err) {
    console.error("Delete category error:", err);

    const message =
      err.response?.data?.message ||
      "Failed to delete category";

    toast.error(message, { id: toastId });
  }
};

  const handleToggleStatus = async (category) => {
  const newStatus = !category.isActive;

  const toastId = toast.loading(
    newStatus ? "Activating category..." : "Deactivating category..."
  );

  try {
    await updateCategory(category._id, {
      isActive: newStatus,
    });

    toast.success(
      newStatus
        ? "Category activated successfully!"
        : "Category deactivated successfully!",
      { id: toastId }
    );

    await fetchCategories();
  } catch (err) {
    console.error("Update category status error:", err);

    const message =
      err.response?.data?.message ||
      "Failed to update category status";

    toast.error(message, { id: toastId });
  }
};

  const inputClass =
    "w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#173d2b]">
            Categories
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage your Nivioma product categories
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center gap-2 rounded-lg bg-[#173d2b] px-5 py-3 text-sm font-medium text-white hover:bg-[#24543b]"
        >
          <Plus size={18} />
          Add Category
        </button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Total Categories</p>
            <FolderOpen className="text-green-800" />
          </div>
          <h2 className="mt-3 text-2xl font-bold text-[#173d2b]">
            {categories.length}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Active Categories</p>
            <CheckCircle className="text-green-600" />
          </div>
          <h2 className="mt-3 text-2xl font-bold text-green-700">
            {categories.filter((c) => c.isActive).length}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Inactive Categories</p>
            <XCircle className="text-red-500" />
          </div>
          <h2 className="mt-3 text-2xl font-bold text-red-600">
            {categories.filter((c) => !c.isActive).length}
          </h2>
        </div>
      </div>

      {/* Search */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border bg-white p-4">
        <div className="relative min-w-[220px] flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search categories..."
            className="w-full rounded-lg border py-3 pl-10 pr-4 text-sm outline-none focus:border-green-700"
          />
        </div>

        <button
          onClick={fetchCategories}
          className="rounded-lg border p-3 text-gray-600 hover:bg-gray-50"
          title="Refresh"
        >
          <RefreshCw size={18} />
        </button>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left">
            <thead className="bg-[#f5f7f2] text-xs uppercase text-gray-500">
              <tr>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Slug</th>
                <th className="px-6 py-4">Description</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="5" className="py-10 text-center text-gray-500">
                    Loading categories...
                  </td>
                </tr>
              ) : filteredCategories.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-10 text-center text-gray-500">
                    No categories found
                  </td>
                </tr>
              ) : (
                filteredCategories.map((category) => (
                  <tr key={category._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {category.image ? (
                          <img
                            src={category.image}
                            alt={category.name}
                            className="h-11 w-11 rounded-lg border object-cover"
                          />
                        ) : (
                          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-green-50 text-green-800">
                            <FolderOpen size={20} />
                          </div>
                        )}

                        <span className="font-medium text-gray-800">
                          {category.name}
                        </span>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-500">
                      {category.slug}
                    </td>

                    <td className="max-w-[220px] truncate px-6 py-4 text-sm text-gray-500">
                      {category.description || "—"}
                    </td>

                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleToggleStatus(category)}
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          category.isActive
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {category.isActive ? "Active" : "Inactive"}
                      </button>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => openEditModal(category)}
                          className="rounded-lg border p-2 text-blue-600 hover:bg-blue-50"
                          title="Edit"
                        >
                          <Edit size={17} />
                        </button>

                        <button
                          onClick={() => handleDelete(category)}
                          className="rounded-lg border p-2 text-red-600 hover:bg-red-50"
                          title="Delete"
                        >
                          <Trash2 size={17} />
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

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b p-5">
              <div>
                <h2 className="text-lg font-bold text-[#173d2b]">
                  {editingId ? "Edit Category" : "Add Category"}
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Manage category information
                </p>
              </div>

              <button
                onClick={() => setShowModal(false)}
                className="rounded-lg p-2 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-5">
              {error && (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                  {error}
                </p>
              )}

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Category Name *
                </label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="e.g. Face Care"
                  required
                />
                <p className="mt-1 text-xs text-gray-400">
                  Slug will be generated automatically.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Description
                </label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows={3}
                  className={inputClass}
                  placeholder="Enter category description..."
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Category Image URL
                </label>
                <input
                  name="image"
                  value={form.image}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="https://example.com/image.jpg"
                />
              </div>

              <label className="flex items-center gap-3 text-sm">
                <input
                  type="checkbox"
                  name="isActive"
                  checked={form.isActive}
                  onChange={handleChange}
                  className="h-4 w-4 accent-green-800"
                />
                Active Category
              </label>

              <div className="flex justify-end gap-3 border-t pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-lg border px-5 py-2.5 text-sm"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#173d2b] px-5 py-2.5 text-sm font-medium text-white disabled:opacity-60"
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Category"
                    : "Create Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CategoryList;

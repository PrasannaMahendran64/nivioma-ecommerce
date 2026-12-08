
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Plus,
  Search,
  Edit,
  Trash2,
  Package,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Star,
  AlertCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import {
  getProducts,
  getCategories,
  deleteProduct,
} from "../../Services/productApi";

const ProductList = () => {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("active");
  const [featured, setFeatured] = useState("");
  const [sort, setSort] = useState("newest");

  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [deletingId, setDeletingId] = useState(null);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getProducts({
        search,
        category,
        status,
        featured,
        sort,
        page,
        limit: 10,
      });

      setProducts(response.data || []);
      setTotal(response.total || 0);
      setPages(response.pages || 1);
    } catch (err) {
  const message =
    err.response?.data?.message ||
    "Unable to load products";

  setError(message);
  toast.error(message);
}finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const data = await getCategories();
      setCategories(data);
    } catch (err) {
      console.error("Category loading error:", err);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [search, category, status, featured, sort, page]);

  const handleDelete = async (id, name) => {
  const confirmed = window.confirm(
    `Are you sure you want to permanently delete "${name}"?`
  );

  if (!confirmed) return;

  const toastId = toast.loading("Deleting product...");

  try {
    setDeletingId(id);

    await deleteProduct(id);

    toast.success("Product deleted successfully!", {
      id: toastId,
    });

    // Refresh current product list
    await fetchProducts();

  } catch (err) {
    console.error("DELETE PRODUCT ERROR:", err);
    console.error("Backend response:", err.response?.data);

    const message =
      err.response?.data?.message ||
      err.message ||
      "Unable to delete product.";

    setError(message);

    toast.error(message, {
      id: toastId,
    });
  } finally {
    setDeletingId(null);
  }
};

  const getImageUrl = (image) => {
    if (!image) return "";

    if (image.startsWith("http")) return image;

    const baseURL = (
      import.meta.env.VITE_API_URL ||
      "http://localhost:4000/api"
    ).replace(/\/api\/?$/, "");

    return `${baseURL}${image.startsWith("/") ? "" : "/"}${image}`;
  };

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div>
          <h1 className="text-2xl font-bold text-[#173d2b]">
            Product Management
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage your Nivioma store products.
          </p>
        </div>

        <button
          onClick={() => navigate("/admin/products/add")}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#173d2b] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#24583e]"
        >
          <Plus size={18} />
          Add Product
        </button>

      </div>

      {/* SUMMARY */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

        <div className="rounded-2xl border border-[#e8e9df] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">
                Total Products
              </p>

              <h2 className="mt-2 text-3xl font-bold text-[#173d2b]">
                {total}
              </h2>
            </div>

            <div className="rounded-xl bg-[#e9f0e8] p-3 text-[#173d2b]">
              <Package size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#e8e9df] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">
                Current Page Products
              </p>

              <h2 className="mt-2 text-3xl font-bold text-[#173d2b]">
                {products.length}
              </h2>
            </div>

            <div className="rounded-xl bg-[#f5efe2] p-3 text-[#9b773b]">
              <Star size={24} />
            </div>
          </div>
        </div>

      </div>

      {/* FILTERS */}
      <div className="rounded-2xl border border-[#e8e9df] bg-white p-5 shadow-sm">

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">

          {/* SEARCH */}
          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search products..."
              className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[#173d2b]"
            />
          </div>

          {/* CATEGORY */}
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#173d2b]"
          >
            <option value="">All Categories</option>

            {categories.map((item) => (
              <option key={item._id} value={item.slug}>
                {item.name}
              </option>
            ))}
          </select>

          {/* STATUS */}
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#173d2b]"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          {/* SORT */}
          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#173d2b]"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="priceLow">Price: Low to High</option>
            <option value="priceHigh">Price: High to Low</option>
            <option value="nameAZ">Name: A to Z</option>
            <option value="nameZA">Name: Z to A</option>
          </select>

        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">

          <label className="flex items-center gap-2 text-sm text-gray-600">
            <input
              type="checkbox"
              checked={featured === "true"}
              onChange={(e) => {
                setFeatured(e.target.checked ? "true" : "");
                setPage(1);
              }}
              className="h-4 w-4 accent-[#173d2b]"
            />
            Featured products only
          </label>

          <button
            onClick={() => {
              setSearch("");
              setCategory("");
              setStatus("active");
              setFeatured("");
              setSort("newest");
              setPage(1);
            }}
            className="flex items-center gap-2 text-sm font-medium text-[#173d2b] hover:underline"
          >
            <RefreshCw size={15} />
            Reset Filters
          </button>

        </div>
      </div>

      {/* PRODUCT TABLE */}
      <div className="overflow-hidden rounded-2xl border border-[#e8e9df] bg-white shadow-sm">

        <div className="border-b border-gray-100 px-5 py-4">
          <h2 className="font-semibold text-[#173d2b]">
            All Products
          </h2>

          <p className="mt-1 text-xs text-gray-500">
            Showing {products.length} of {total} products
          </p>
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center">
            <RefreshCw className="animate-spin text-[#173d2b]" size={28} />
          </div>
        ) : error ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 p-6 text-center">
            <AlertCircle className="text-red-500" size={30} />

            <p className="text-sm text-red-600">{error}</p>

            <button
              onClick={fetchProducts}
              className="rounded-lg bg-[#173d2b] px-4 py-2 text-sm text-white"
            >
              Try Again
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center p-6 text-center">
            <Package size={42} className="text-gray-300" />

            <h3 className="mt-3 font-semibold text-gray-700">
              No products found
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Try changing your filters or add a new product.
            </p>
          </div>
        ) : (

          <div className="overflow-x-auto">

            <table className="w-full min-w-[850px] text-left">

              <thead className="bg-[#f8f8f3] text-xs uppercase tracking-wider text-gray-500">
                <tr>
                  <th className="px-5 py-4">Product</th>
                  <th className="px-5 py-4">Category</th>
                  <th className="px-5 py-4">Price</th>
                  <th className="px-5 py-4">Stock</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-center">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">

                {products.map((product) => {

                  const image = product.images?.[0];

                  return (
                    <tr
                      key={product._id}
                      className="transition hover:bg-[#fafbf8]"
                    >

                      {/* PRODUCT */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">

                          {image ? (
                            <img
                              src={getImageUrl(image)}
                              alt={product.name}
                              className="h-14 w-14 rounded-xl border border-gray-100 object-cover"
                            />
                          ) : (
                            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#edf1e9] text-[#173d2b]">
                              <Package size={24} />
                            </div>
                          )}

                          <div>
                            <p className="font-semibold text-[#173d2b]">
                              {product.name}
                            </p>

                            <p className="mt-1 text-xs text-gray-400">
                              SKU: {product.sku || "N/A"}
                            </p>

                            {product.isFeatured && (
                              <span className="mt-1 inline-flex items-center gap-1 text-xs text-amber-600">
                                <Star size={12} fill="currentColor" />
                                Featured
                              </span>
                            )}
                          </div>

                        </div>
                      </td>

                      {/* CATEGORY */}
                      <td className="px-5 py-4">
                        <div className="flex max-w-52 flex-wrap gap-1">
                          {product.categories?.map((cat) => (
                            <span
                              key={cat._id || cat}
                              className="rounded-md bg-[#edf2e9] px-2 py-1 text-xs text-[#315b3f]"
                            >
                              {cat.name || "Category"}
                            </span>
                          ))}
                        </div>
                      </td>

                      {/* PRICE */}
                      <td className="px-5 py-4">
                        <p className="font-semibold text-gray-800">
                          ₹{Number(product.price || 0).toLocaleString("en-IN")}
                        </p>

                        {product.compareAtPrice > product.price && (
                          <p className="text-xs text-gray-400 line-through">
                            ₹{Number(product.compareAtPrice).toLocaleString("en-IN")}
                          </p>
                        )}
                      </td>

                      {/* STOCK */}
                      <td className="px-5 py-4">
                        <span className={`font-medium ${
                          product.stock <= 10
                            ? "text-red-600"
                            : "text-gray-700"
                        }`}>
                          {product.stock}
                        </span>

                        <p className="text-xs text-gray-400">
                          {product.stock <= 10 ? "Low Stock" : "In Stock"}
                        </p>
                      </td>

                      {/* STATUS */}
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          product.isActive
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-600"
                        }`}>
                          {product.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      {/* ACTIONS */}
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-center gap-2">

                          <button
                            onClick={() =>
                              navigate(`/admin/products/edit/${product._id}`)
                            }
                            title="Edit Product"
                            className="rounded-lg bg-blue-50 p-2 text-blue-600 hover:bg-blue-100"
                          >
                            <Edit size={17} />
                          </button>

                          <button
                            onClick={() =>
                              handleDelete(product._id, product.name)
                            }
                            disabled={deletingId === product._id}
                            title="Delete Product"
                            className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100 disabled:opacity-50"
                          >
                            {deletingId === product._id ? (
                              <RefreshCw size={17} className="animate-spin" />
                            ) : (
                              <Trash2 size={17} />
                            )}
                          </button>

                        </div>
                      </td>

                    </tr>
                  );
                })}

              </tbody>
            </table>

          </div>
        )}

        {/* PAGINATION */}
        {!loading && !error && products.length > 0 && (
          <div className="flex flex-col items-center justify-between gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row">

            <p className="text-sm text-gray-500">
              Page {page} of {pages}
            </p>

            <div className="flex items-center gap-2">

              <button
                disabled={page <= 1}
                onClick={() => setPage((prev) => prev - 1)}
                className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={18} />
              </button>

              <span className="rounded-lg bg-[#173d2b] px-4 py-2 text-sm font-medium text-white">
                {page}
              </span>

              <button
                disabled={page >= pages}
                onClick={() => setPage((prev) => prev + 1)}
                className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight size={18} />
              </button>

            </div>
          </div>
        )}

      </div>

    </div>
  );
};

export default ProductList;

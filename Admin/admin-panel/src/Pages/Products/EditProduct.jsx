
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Save,
  ImagePlus,
  X,
  LoaderCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import {
  getProductById,
  getCategories,
  updateProduct,
} from "../../Services/productApi";

const API_BASE = (
  import.meta.env.VITE_API_URL || "http://localhost:4000/api"
).replace(/\/api\/?$/, "");

const getImageUrl = (image) => {
  if (!image) return "";
  if (image.startsWith("http")) return image;
  return `${API_BASE}${image.startsWith("/") ? "" : "/"}${image}`;
};

const arrayToText = (value) =>
  Array.isArray(value) ? value.join(", ") : "";

const EditProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [existingImages, setExistingImages] = useState([]);
  const [newImages, setNewImages] = useState([]);

  const [form, setForm] = useState({
    name: "",
    sku: "",
    brand: "Nivioma",
    productType: "",
    shortDescription: "",
    description: "",
    price: "",
    compareAtPrice: "",
    stock: "0",
    categories: [],
    subcategory: "",
    weight: "",
    ageRange: "",
    applicationArea: "",
    texture: "",
    fragrance: "",
    countryOfOrigin: "India",
    storageInstructions: "",
    ingredients: "",
    benefits: "",
    skinTypes: "",
    skinConcerns: "",
    howToUse: "",
    warnings: "",
    tags: "",
    isFeatured: false,
    isActive: true,
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError("");

        const [productResponse, categoryResponse] =
          await Promise.all([
            getProductById(id),
            getCategories(),
          ]);

        const product = productResponse.data;

        setCategories(categoryResponse);

        setExistingImages(product.images || []);

        setForm({
          name: product.name || "",
          sku: product.sku || "",
          brand: product.brand || "Nivioma",
          productType: product.productType || "",
          shortDescription: product.shortDescription || "",
          description: product.description || "",
          price: product.price ?? "",
          compareAtPrice: product.compareAtPrice ?? "",
          stock: product.stock ?? 0,

          categories: (product.categories || []).map(
            (category) => category._id
          ),

          subcategory: product.subcategory || "",
          weight: product.weight || "",
          ageRange: product.ageRange || "",
          applicationArea: product.applicationArea || "",
          texture: product.texture || "",
          fragrance: product.fragrance || "",
          countryOfOrigin: product.countryOfOrigin || "India",
          storageInstructions: product.storageInstructions || "",

          ingredients: arrayToText(product.ingredients),
          benefits: arrayToText(product.benefits),
          skinTypes: arrayToText(product.skinTypes),
          skinConcerns: arrayToText(product.skinConcerns),
          howToUse: arrayToText(product.howToUse),
          warnings: arrayToText(product.warnings),
          tags: arrayToText(product.tags),

          isFeatured: Boolean(product.isFeatured),
          isActive: product.isActive !== false,
        });
      } catch (err) {
        console.error("Load product error:", err);
        setError(
          err.response?.data?.message ||
          "Failed to load product details"
        );
        toast.error(message);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [id]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleCategoryChange = (categoryId) => {
    setForm((prev) => ({
      ...prev,
      categories: prev.categories.includes(categoryId)
        ? prev.categories.filter((id) => id !== categoryId)
        : [...prev.categories, categoryId],
    }));
  };

  const handleImageChange = (e) => {
  const files = Array.from(e.target.files || []);

  if (existingImages.length + newImages.length + files.length > 5) {
    showError("Maximum 5 product images are allowed.");
    e.target.value = "";
    return;
  }

  const validFiles = files.filter((file) =>
    file.type.startsWith("image/")
  );

  if (validFiles.length !== files.length) {
    showError("Please select valid image files only.");
  } else {
    setError("");
  }

  setNewImages((prev) => [...prev, ...validFiles]);
  e.target.value = "";
};

  const removeExistingImage = (image) => {
    setExistingImages((prev) =>
      prev.filter((item) => item !== image)
    );
  };

  const removeNewImage = (index) => {
    setNewImages((prev) =>
      prev.filter((_, i) => i !== index)
    );
  };

  const toArray = (value) =>
    value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

 const handleSubmit = async (e) => {
  e.preventDefault();
  setError("");

  if (!form.name.trim()) {
    showError("Product name is required.");
    return;
  }

  if (!form.description.trim()) {
    showError("Product description is required.");
    return;
  }

  if (form.price === "" || Number(form.price) < 0) {
    showError("Enter a valid selling price.");
    return;
  }

  if (form.categories.length === 0) {
    showError("Select at least one category.");
    return;
  }

  if (
    !Number.isInteger(Number(form.stock)) ||
    Number(form.stock) < 0
  ) {
    showError("Stock must be a non-negative integer.");
    return;
  }

  const toastId = toast.loading("Updating product...");

  try {
    setSaving(true);

    const formData = new FormData();

    const normalFields = [
      "name",
      "sku",
      "brand",
      "productType",
      "shortDescription",
      "description",
      "price",
      "compareAtPrice",
      "stock",
      "subcategory",
      "weight",
      "ageRange",
      "applicationArea",
      "texture",
      "fragrance",
      "countryOfOrigin",
      "storageInstructions",
    ];

    normalFields.forEach((field) => {
      formData.append(field, form[field] ?? "");
    });

    formData.append(
      "categories",
      JSON.stringify(form.categories)
    );

    const arrayFields = [
      "ingredients",
      "benefits",
      "skinTypes",
      "skinConcerns",
      "howToUse",
      "warnings",
      "tags",
    ];

    arrayFields.forEach((field) => {
      formData.append(
        field,
        JSON.stringify(toArray(form[field]))
      );
    });

    formData.append("isFeatured", String(form.isFeatured));
    formData.append("isActive", String(form.isActive));

    // Existing images
    formData.append(
      "images",
      JSON.stringify(existingImages)
    );

    // New images
    newImages.forEach((file) => {
      formData.append("images", file);
    });

    await updateProduct(id, formData);

    toast.success("Product updated successfully!", {
      id: toastId,
    });

    navigate("/admin/products");
  } catch (err) {
    console.error("Update product error:", err);

    const message =
      err.response?.data?.message ||
      err.message ||
      "Failed to update product.";

    setError(message);

    toast.error(message, {
      id: toastId,
    });
  } finally {
    setSaving(false);
  }
};

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <LoaderCircle className="animate-spin text-green-800" size={32} />
      </div>
    );
  }

  if (error && !form.name) {
    return (
      <div className="rounded-xl bg-white p-8 text-center shadow-sm">
        <p className="mb-4 text-red-600">{error}</p>
        <button
          onClick={() => navigate("/admin/products")}
          className="rounded-lg bg-[#173d2b] px-5 py-2 text-white"
        >
          Back to Products
        </button>
      </div>
    );
  }

  const inputClass =
    "w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-green-700 focus:ring-2 focus:ring-green-100";

  const labelClass =
    "mb-2 block text-sm font-medium text-gray-700";

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate("/admin/products")}
            className="rounded-lg border bg-white p-2 hover:bg-gray-50"
          >
            <ArrowLeft size={20} />
          </button>

          <div>
            <h1 className="text-2xl font-bold text-[#173d2b]">
              Edit Product
            </h1>
            <p className="text-sm text-gray-500">
              Update your product information
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-lg font-semibold text-[#173d2b]">
            Basic Information
          </h2>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className={labelClass}>Product Name *</label>
              <input
                className={inputClass}
                name="name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label className={labelClass}>SKU</label>
              <input
                className={inputClass}
                name="sku"
                value={form.sku}
                onChange={handleChange}
              />
            </div>

            <div>
              <label className={labelClass}>Brand</label>
              <input
                className={inputClass}
                name="brand"
                value={form.brand}
                onChange={handleChange}
              />
            </div>

            <div>
              <label className={labelClass}>Product Type</label>
              <input
                className={inputClass}
                name="productType"
                value={form.productType}
                onChange={handleChange}
              />
            </div>

            <div className="md:col-span-2">
              <label className={labelClass}>Short Description</label>
              <textarea
                className={inputClass}
                name="shortDescription"
                value={form.shortDescription}
                onChange={handleChange}
                rows={2}
              />
            </div>

            <div className="md:col-span-2">
              <label className={labelClass}>Full Description *</label>
              <textarea
                className={inputClass}
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={4}
                required
              />
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-lg font-semibold text-[#173d2b]">
            Pricing & Inventory
          </h2>

          <div className="grid gap-5 md:grid-cols-3">
            {[
              ["Selling Price (₹) *", "price"],
              ["Compare Price (₹)", "compareAtPrice"],
              ["Available Stock", "stock"],
            ].map(([label, name]) => (
              <div key={name}>
                <label className={labelClass}>{label}</label>
                <input
                  className={inputClass}
                  type="number"
                  min="0"
                  name={name}
                  value={form[name]}
                  onChange={handleChange}
                  required={name === "price"}
                />
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <h2 className="mb-2 text-lg font-semibold text-[#173d2b]">
            Product Categories
          </h2>
          <p className="mb-5 text-sm text-gray-500">
            Select one or more categories.
          </p>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <label
                key={category._id}
                className="flex cursor-pointer items-center gap-3 rounded-lg border p-3 hover:bg-green-50"
              >
                <input
                  type="checkbox"
                  checked={form.categories.includes(category._id)}
                  onChange={() => handleCategoryChange(category._id)}
                  className="h-4 w-4 accent-green-800"
                />
                <span className="text-sm text-gray-700">
                  {category.name}
                </span>
              </label>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-lg font-semibold text-[#173d2b]">
            Product Images
          </h2>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
            {existingImages.map((image) => (
              <div key={image} className="relative">
                <img
                  src={getImageUrl(image)}
                  alt="Existing product"
                  className="h-32 w-full rounded-lg border object-cover"
                />
                <button
                  type="button"
                  onClick={() => removeExistingImage(image)}
                  className="absolute right-2 top-2 rounded-full bg-red-600 p-1 text-white"
                  title="Remove image"
                >
                  <X size={14} />
                </button>
              </div>
            ))}

            {newImages.map((file, index) => (
              <div key={`${file.name}-${index}`} className="relative">
                <img
                  src={URL.createObjectURL(file)}
                  alt="New product preview"
                  className="h-32 w-full rounded-lg border object-cover"
                />
                <button
                  type="button"
                  onClick={() => removeNewImage(index)}
                  className="absolute right-2 top-2 rounded-full bg-red-600 p-1 text-white"
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>

          <label className="mt-5 flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-gray-300 p-5 text-sm text-gray-600 hover:border-green-700 hover:bg-green-50">
            <ImagePlus size={20} />
            Add Product Images
            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={handleImageChange}
            />
          </label>

          <p className="mt-2 text-xs text-gray-500">
            Maximum 5 images in total. Existing images are kept unless removed.
          </p>
        </section>

        <section className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-lg font-semibold text-[#173d2b]">
            Product Details
          </h2>

          <div className="grid gap-5 md:grid-cols-2">
            {[
              ["Subcategory", "subcategory"],
              ["Weight", "weight"],
              ["Age Range", "ageRange"],
              ["Application Area", "applicationArea"],
              ["Texture", "texture"],
              ["Fragrance", "fragrance"],
              ["Country of Origin", "countryOfOrigin"],
              ["Storage Instructions", "storageInstructions"],
            ].map(([label, name]) => (
              <div key={name}>
                <label className={labelClass}>{label}</label>
                <input
                  className={inputClass}
                  name={name}
                  value={form[name]}
                  onChange={handleChange}
                />
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-lg font-semibold text-[#173d2b]">
            Ingredients & Benefits
          </h2>

          <div className="grid gap-5 md:grid-cols-2">
            {[
              ["Ingredients", "ingredients"],
              ["Benefits", "benefits"],
              ["Skin Types", "skinTypes"],
              ["Skin Concerns", "skinConcerns"],
              ["How To Use", "howToUse"],
              ["Warnings", "warnings"],
              ["Tags", "tags"],
            ].map(([label, name]) => (
              <div key={name}>
                <label className={labelClass}>
                  {label}
                  <span className="ml-1 text-xs text-gray-400">
                    (comma separated)
                  </span>
                </label>
                <textarea
                  className={inputClass}
                  name={name}
                  value={form[name]}
                  onChange={handleChange}
                  rows={3}
                />
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-lg font-semibold text-[#173d2b]">
            Product Status
          </h2>

          <div className="flex flex-wrap gap-8">
            <label className="flex items-center gap-3 text-sm">
              <input
                type="checkbox"
                name="isFeatured"
                checked={form.isFeatured}
                onChange={handleChange}
                className="h-4 w-4 accent-green-800"
              />
              Featured Product
            </label>

            <label className="flex items-center gap-3 text-sm">
              <input
                type="checkbox"
                name="isActive"
                checked={form.isActive}
                onChange={handleChange}
                className="h-4 w-4 accent-green-800"
              />
              Active Product
            </label>
          </div>
        </section>

        <div className="flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate("/admin/products")}
            className="rounded-lg border border-gray-300 bg-white px-6 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 rounded-lg bg-[#173d2b] px-6 py-3 text-sm font-medium text-white hover:bg-[#24543b] disabled:opacity-60"
          >
            {saving ? (
              <LoaderCircle className="animate-spin" size={18} />
            ) : (
              <Save size={18} />
            )}
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditProduct;


import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Upload,
  X,
  Plus,
  Package,
  Save,
  Loader2,
  ImagePlus,
} from "lucide-react";
import toast from "react-hot-toast";
import { createProduct, getCategories } from "../../Services/productApi";

const initialForm = {
  name: "",
  sku: "",
  brand: "Nivioma",
  description: "",
  shortDescription: "",
  price: "",
  compareAtPrice: "",
  stock: "0",
  productType: "",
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
};

const arrayFields = [
  "ingredients",
  "benefits",
  "skinTypes",
  "skinConcerns",
  "howToUse",
  "warnings",
  "tags",
];

const AddProduct = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [categories, setCategories] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [images, setImages] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [categoryLoading, setCategoryLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch active categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await getCategories();
        setCategories(data);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load categories."
        );
      } finally {
        setCategoryLoading(false);
      }
    };

    fetchCategories();
  }, []);

  // Create and clean up image previews
  useEffect(() => {
    const urls = images.map((image) => URL.createObjectURL(image));

    setPreviews(urls);

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [images]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleCategoryChange = (categoryId) => {
    setSelectedCategories((prev) =>
      prev.includes(categoryId)
        ? prev.filter((id) => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  const handleImageChange = (e) => {
    const selectedFiles = Array.from(e.target.files || []);

    if (images.length + selectedFiles.length > 5) {
  showError("You can upload a maximum of 5 images.");
  e.target.value = "";
  return;
}

const validFiles = selectedFiles.filter((file) =>
  file.type.startsWith("image/")
);

if (validFiles.length !== selectedFiles.length) {
  showError("Please select valid image files only.");
} else {
  setError("");
}

setImages((prev) => [...prev, ...validFiles]);
e.target.value = "";
  };

  const removeImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const splitArray = (value) =>
    value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

  const handleSubmit = async (e) => {
  e.preventDefault();
  setError("");

  // Validation
  if (!form.name.trim()) {
    showError("Product name is required.");
    return;
  }

  if (!form.description.trim()) {
    showError("Product description is required.");
    return;
  }

  if (form.price === "" || Number(form.price) < 0) {
    showError("Please enter a valid product price.");
    return;
  }

  if (selectedCategories.length === 0) {
    showError("Please select at least one category.");
    return;
  }

  if (
    form.compareAtPrice !== "" &&
    Number(form.compareAtPrice) < 0
  ) {
    showError("Compare price cannot be negative.");
    return;
  }

  if (Number(form.stock) < 0) {
    showError("Stock cannot be negative.");
    return;
  }

  const toastId = toast.loading("Creating product...");

  try {
    setLoading(true);

    const formData = new FormData();

    const excludedFields = [
      ...arrayFields,
      "isFeatured",
      "isActive",
    ];

    Object.entries(form).forEach(([key, value]) => {
      if (!excludedFields.includes(key) && value !== "") {
        formData.append(key, value);
      }
    });

    // Categories
    formData.append(
      "categories",
      JSON.stringify(selectedCategories)
    );

    // Array fields
    arrayFields.forEach((field) => {
      formData.append(
        field,
        JSON.stringify(splitArray(form[field]))
      );
    });

    // Boolean fields
    formData.append("isFeatured", String(form.isFeatured));
    formData.append("isActive", String(form.isActive));

    // Images
    images.forEach((image) => {
      formData.append("images", image);
    });

    const response = await createProduct(formData);

    if (response.success) {
      toast.success("Product created successfully!", {
        id: toastId,
      });

      navigate("/admin/products");
    } else {
      const message =
        response.message || "Product creation failed.";

      setError(message);
      toast.error(message, { id: toastId });
    }
  } catch (err) {
    console.error("CREATE PRODUCT ERROR:", err);
    console.error("Backend response:", err.response?.data);

    const message =
      err.response?.data?.message ||
      err.message ||
      "Something went wrong while creating the product.";

    setError(message);
    toast.error(message, { id: toastId });
  } finally {
    setLoading(false);
  }
};

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#173d2b] focus:ring-2 focus:ring-[#173d2b]/10";

  const labelClass =
    "mb-2 block text-sm font-medium text-gray-700";

  const sectionClass =
    "rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-7";

  const SectionTitle = ({ title, description }) => (
    <div className="mb-6">
      <h2 className="text-lg font-semibold text-[#173d2b]">
        {title}
      </h2>
      {description && (
        <p className="mt-1 text-sm text-gray-500">
          {description}
        </p>
      )}
    </div>
  );

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate("/admin/products")}
            className="rounded-xl border border-gray-200 bg-white p-3 text-gray-600 hover:bg-gray-50"
          >
            <ArrowLeft size={19} />
          </button>

          <div>
            <h1 className="text-2xl font-bold text-[#173d2b]">
              Add New Product
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Create a new product for your Nivioma store.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-xl bg-[#eaf1e9] px-4 py-2 text-sm font-medium text-[#173d2b]">
          <Package size={18} />
          Product Management
        </div>
      </div>

      {error && (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <p>{error}</p>
          <button type="button" onClick={() => setError("")}>
            <X size={18} />
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <section className={sectionClass}>
          <SectionTitle
            title="Basic Information"
            description="Enter the main information about your product."
          />

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className={labelClass}>Product Name *</label>
              <input
                className={inputClass}
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Example: Natural Aloe Vera Face Cream"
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
                placeholder="NIV-FC-001"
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
                placeholder="Face Cream"
              />
            </div>

            <div className="md:col-span-2">
              <label className={labelClass}>
                Short Description
              </label>
              <textarea
                className={inputClass}
                rows="2"
                name="shortDescription"
                value={form.shortDescription}
                onChange={handleChange}
                placeholder="Write a short product summary..."
              />
            </div>

            <div className="md:col-span-2">
              <label className={labelClass}>
                Full Description *
              </label>
              <textarea
                className={inputClass}
                rows="5"
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Enter complete product details..."
                required
              />
            </div>
          </div>
        </section>

        {/* Pricing and Inventory */}
        <section className={sectionClass}>
          <SectionTitle
            title="Pricing & Inventory"
            description="Manage product pricing and available stock."
          />

          <div className="grid gap-5 md:grid-cols-3">
            <div>
              <label className={labelClass}>Selling Price (₹) *</label>
              <input
                className={inputClass}
                type="number"
                min="0"
                step="0.01"
                name="price"
                value={form.price}
                onChange={handleChange}
                placeholder="499"
                required
              />
            </div>

            <div>
              <label className={labelClass}>
                Compare Price (₹)
              </label>
              <input
                className={inputClass}
                type="number"
                min="0"
                step="0.01"
                name="compareAtPrice"
                value={form.compareAtPrice}
                onChange={handleChange}
                placeholder="699"
              />
            </div>

            <div>
              <label className={labelClass}>Available Stock</label>
              <input
                className={inputClass}
                type="number"
                min="0"
                name="stock"
                value={form.stock}
                onChange={handleChange}
              />
            </div>
          </div>
        </section>

        {/* Categories */}
        <section className={sectionClass}>
          <SectionTitle
            title="Product Categories"
            description="Select one or more categories for this product."
          />

          {categoryLoading ? (
            <p className="text-sm text-gray-500">
              Loading categories...
            </p>
          ) : categories.length === 0 ? (
            <p className="text-sm text-red-600">
              No active categories found. Please create categories first.
            </p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((category) => (
                <label
                  key={category._id}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                    selectedCategories.includes(category._id)
                      ? "border-[#173d2b] bg-[#edf4ed]"
                      : "border-gray-200 hover:border-gray-400"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selectedCategories.includes(category._id)}
                    onChange={() =>
                      handleCategoryChange(category._id)
                    }
                    className="h-4 w-4 accent-[#173d2b]"
                  />

                  <span className="text-sm font-medium text-gray-700">
                    {category.name}
                  </span>
                </label>
              ))}
            </div>
          )}

          <p className="mt-4 text-xs text-gray-500">
            Selected categories: {selectedCategories.length}
          </p>
        </section>

        {/* Product Images */}
        <section className={sectionClass}>
          <SectionTitle
            title="Product Images"
            description="Upload up to 5 product images. Supported formats: JPG, PNG and WEBP."
          />

          <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-300 bg-gray-50 p-8 text-center transition hover:border-[#173d2b] hover:bg-[#f4f7f2]">
            <ImagePlus size={35} className="text-[#173d2b]" />

            <p className="mt-3 text-sm font-semibold text-gray-700">
              Click to upload product images
            </p>

            <p className="mt-1 text-xs text-gray-500">
              {images.length}/5 images selected
            </p>

            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageChange}
              className="hidden"
            />
          </label>

          {previews.length > 0 && (
            <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
              {previews.map((preview, index) => (
                <div
                  key={preview}
                  className="group relative overflow-hidden rounded-xl border border-gray-200"
                >
                  <img
                    src={preview}
                    alt={`Product preview ${index + 1}`}
                    className="h-36 w-full object-cover"
                  />

                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute right-2 top-2 rounded-full bg-red-600 p-1.5 text-white"
                  >
                    <X size={15} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Product Details */}
        <section className={sectionClass}>
          <SectionTitle
            title="Additional Product Details"
            description="Add product specifications and usage information."
          />

          <div className="grid gap-5 md:grid-cols-2">
            {[
              ["subcategory", "Subcategory", "Example: Moisturizer"],
              ["weight", "Weight", "Example: 100g"],
              ["ageRange", "Age Range", "Example: 18+"],
              ["applicationArea", "Application Area", "Example: Face"],
              ["texture", "Texture", "Example: Cream"],
              ["fragrance", "Fragrance", "Example: Natural"],
              ["countryOfOrigin", "Country of Origin", "India"],
              ["storageInstructions", "Storage Instructions", "Store in a cool place"],
            ].map(([name, label, placeholder]) => (
              <div key={name}>
                <label className={labelClass}>{label}</label>
                <input
                  className={inputClass}
                  name={name}
                  value={form[name]}
                  onChange={handleChange}
                  placeholder={placeholder}
                />
              </div>
            ))}
          </div>
        </section>

        {/* Product Benefits */}
        <section className={sectionClass}>
          <SectionTitle
            title="Ingredients & Benefits"
            description="Separate multiple values with commas."
          />

          <div className="grid gap-5 md:grid-cols-2">
            {[
              ["ingredients", "Ingredients", "Aloe Vera, Vitamin E, Coconut Oil"],
              ["benefits", "Benefits", "Hydration, Soft Skin, Nourishment"],
              ["skinTypes", "Skin Types", "Dry Skin, Normal Skin"],
              ["skinConcerns", "Skin Concerns", "Dryness, Dullness"],
              ["howToUse", "How To Use", "Apply gently, Use daily"],
              ["warnings", "Warnings", "For external use only"],
              ["tags", "Product Tags", "Natural, Organic, Skincare"],
            ].map(([name, label, placeholder]) => (
              <div key={name}>
                <label className={labelClass}>{label}</label>
                <textarea
                  className={inputClass}
                  rows="3"
                  name={name}
                  value={form[name]}
                  onChange={handleChange}
                  placeholder={placeholder}
                />
              </div>
            ))}
          </div>
        </section>

        {/* Product Status */}
        <section className={sectionClass}>
          <SectionTitle
            title="Product Status"
            description="Control product visibility in your store."
          />

          <div className="flex flex-wrap gap-6">
            <label className="flex items-center gap-3 text-sm text-gray-700">
              <input
                type="checkbox"
                name="isFeatured"
                checked={form.isFeatured}
                onChange={handleChange}
                className="h-4 w-4 accent-[#173d2b]"
              />
              Featured Product
            </label>

            <label className="flex items-center gap-3 text-sm text-gray-700">
              <input
                type="checkbox"
                name="isActive"
                checked={form.isActive}
                onChange={handleChange}
                className="h-4 w-4 accent-[#173d2b]"
              />
              Active Product
            </label>
          </div>
        </section>

        {/* Submit */}
        <div className="flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate("/admin/products")}
            className="rounded-xl border border-gray-300 bg-white px-6 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={loading || categoryLoading}
            className="flex items-center gap-2 rounded-xl bg-[#173d2b] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#24543b] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <Save size={18} />
                Create Product
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddProduct;

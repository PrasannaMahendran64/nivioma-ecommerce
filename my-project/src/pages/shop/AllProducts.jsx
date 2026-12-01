
import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

import ProductCard from "../../Components/product/ProductCard";
import useProducts from "../../hooks/useProducts";

const AllProducts = ({ onAddToCart }) => {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("default");

  const [searchParams, setSearchParams] = useSearchParams();

  const category = searchParams.get("category") || "all";

  const { products = [], loading, error } = useProducts({
  limit: 100,
});

  // NIVIOMA categories
  const categories = [
    { label: "All", value: "all" },
    { label: "Best Sellers", value: "best-sellers" },
    { label: "Face Care", value: "face-care" },
    { label: "Skincare", value: "skincare" },
    { label: "Hair Care", value: "hair-care" },
    { label: "Kids Care", value: "kids-care" },
    { label: "Body Care", value: "body-care" },
    { label: "Gift Sets", value: "gift-sets" },
  ];

  // Change category
  const handleCategoryChange = (value) => {
    if (value === "all") {
      setSearchParams({});
    } else {
      setSearchParams({ category: value });
    }
  };

  // Normalize text for matching
  const normalize = (value) =>
    String(value || "")
      .trim()
      .toLowerCase()
      .replace(/&/g, "and")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

  // Get category slugs from product
const getProductCategorySlugs = (product) => {
  if (!Array.isArray(product.categories)) {
    return [];
  }

  return product.categories
    .map((item) => {
      if (typeof item === "string") {
        return normalize(item);
      }

      return normalize(item?.slug || item?.name);
    })
    .filter(Boolean);
};

  // Filter and sort products
 
const filteredProducts = useMemo(() => {
  const searchText = search.trim().toLowerCase();

  let result = products.filter((product) => {
    const categorySlugs = getProductCategorySlugs(product);

    const subcategorySlug = normalize(product.subcategory);
    const productType = normalize(product.productType);

    // Category filtering
    let matchesCategory = true;

    if (category === "best-sellers") {
      matchesCategory = product.isFeatured === true;
    } else if (category === "gift-sets") {
      matchesCategory =
        productType === "gift-set" ||
        normalize(product.name).includes("gift-set") ||
        (product.tags || []).some((tag) =>
          ["gift-set", "gift-sets"].includes(normalize(tag))
        );
    } else if (category !== "all") {
      matchesCategory =
        categorySlugs.includes(normalize(category)) ||
        subcategorySlug === normalize(category);
    }

    // Search filtering
    const searchableText = [
      product.name,
      product.description,
      product.shortDescription,
      product.brand,
      product.subcategory,
      product.productType,
      ...categorySlugs,
      ...(product.ingredients || []),
      ...(product.benefits || []),
      ...(product.skinTypes || []),
      ...(product.skinConcerns || []),
      ...(product.tags || []),
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    const matchesSearch =
      !searchText || searchableText.includes(searchText);

    return matchesCategory && matchesSearch;
  });

  // Price sorting
  if (sort === "low-high") {
    result.sort((a, b) => Number(a.price) - Number(b.price));
  } else if (sort === "high-low") {
    result.sort((a, b) => Number(b.price) - Number(a.price));
  }

  return result;
}, [products, search, category, sort]);


  // Page title
  const pageTitle = {
    all: "All Products",
    "best-sellers": "Best Sellers",
    "face-care": "Face Care Collection",
    skincare: "Skincare Collection",
    "hair-care": "Hair Care Collection",
    "kids-care": "Kids Care Collection",
    "body-care": "Body Care Collection",
    "gift-sets": "Gift Sets Collection",
  }[category] || "All Products";

  return (
    <section className="min-h-screen bg-[#F5F3E9] px-5 py-24 md:px-10 lg:px-16">
      <div className="mx-auto max-w-[1500px]">

        {/* HEADER */}
        <div className="mb-12 text-center">
          <p className="text-xs font-semibold uppercase tracking-[3px] text-[#718B50]">
            Discover Nivioma
          </p>

          <h1 className="mt-4 font-serif text-4xl text-[#102819] sm:text-5xl lg:text-6xl">
            {pageTitle}
          </h1>

          <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-[#718071]">
            Explore our natural beauty and skincare essentials,
            thoughtfully selected for your everyday care.
          </p>
        </div>

        {/* FILTERS */}
        <div className="mb-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">

          {/* SEARCH */}
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products, ingredients..."
            className="w-full rounded-full border border-[#102819]/20 bg-[#FBFAF5] px-6 py-4 text-sm text-[#102819] outline-none transition focus:border-[#718B50] lg:max-w-sm"
          />

          {/* CATEGORY BUTTONS */}
          <div className="flex flex-wrap gap-2">
            {categories.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => handleCategoryChange(item.value)}
                className={`rounded-full px-5 py-3 text-xs font-semibold transition-all ${
                  category === item.value
                    ? "bg-[#102819] text-white"
                    : "border border-[#102819]/20 text-[#102819] hover:bg-[#DCE9C5]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* SORT */}
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-full border border-[#102819]/20 bg-[#FBFAF5] px-5 py-4 text-sm text-[#102819] outline-none"
          >
            <option value="default">Default Sorting</option>
            <option value="low-high">Price: Low to High</option>
            <option value="high-low">Price: High to Low</option>
          </select>
        </div>

        {/* LOADING */}
        {loading && (
          <div className="py-16 text-center">
            <p className="text-sm text-[#718071]">
              Loading products...
            </p>
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="py-16 text-center">
            <p className="text-sm text-red-500">{error}</p>
          </div>
        )}

        {/* PRODUCTS */}
        {!loading && !error && (
          <>
            <div className="mb-6 flex items-center justify-between">
              <p className="text-xs text-[#899181]">
                Showing {filteredProducts.length} products
              </p>
            </div>

            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product._id}
                    product={product}
                    onAddToCart={onAddToCart}
                  />
                ))}
              </div>
            ) : (
              <div className="py-20 text-center">
                <h3 className="font-serif text-2xl text-[#102819]">
                  No Products Found
                </h3>

                <p className="mt-3 text-sm text-[#718071]">
                  Try another search or category.
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    handleCategoryChange("all");
                  }}
                  className="mt-6 rounded-full bg-[#102819] px-6 py-3 text-xs font-semibold text-white transition hover:bg-[#718B50]"
                >
                  Clear Filters
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
};

export default AllProducts;

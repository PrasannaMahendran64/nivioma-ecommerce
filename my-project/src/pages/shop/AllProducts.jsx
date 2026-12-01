
import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

import ProductCard from "../../Components/product/ProductCard";
import useProducts from "../../hooks/useProducts";

const AllProducts = ({ onAddToCart }) => {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("default");

  const [searchParams, setSearchParams] = useSearchParams();

  const category = searchParams.get("category") || "all";

  const { products, loading, error } = useProducts();

  const categories = [
    { label: "All", value: "all" },
    { label: "Best Sellers", value: "best-sellers" },
    { label: "Face Care", value: "face-care" },
    { label: "Skincare", value: "skin-care" },
    { label: "Hair Care", value: "hair-care" },
    { label: "Kids Care", value: "kids-care" },
    { label: "Body Care", value: "body-care" },
    { label: "Gift Sets", value: "gift-sets" },
  ];

  const handleCategoryChange = (value) => {
    if (value === "all") {
      setSearchParams({});
    } else {
      setSearchParams({ category: value });
    }
  };

  const filteredProducts = useMemo(() => {
    let result = products.filter((product) => {
      const categoryName =
        typeof product.category === "object"
          ? product.category?.name
          : product.category || "";

      const categorySlug = categoryName
        .toLowerCase()
        .replace(/\s+/g, "-");

      const subcategorySlug = (product.subcategory || "")
        .toLowerCase()
        .replace(/\s+/g, "-");

      const matchesCategory =
        category === "all"
          ? true
          : category === "best-sellers"
          ? product.isFeatured === true
          : categorySlug === category ||
            subcategorySlug === category;

      const matchesSearch =
        product.name?.toLowerCase().includes(search.toLowerCase()) ||
        categoryName.toLowerCase().includes(search.toLowerCase()) ||
        product.subcategory?.toLowerCase().includes(search.toLowerCase()) ||
        product.tags?.some((tag) =>
          tag.toLowerCase().includes(search.toLowerCase())
        );

      return matchesCategory && matchesSearch;
    });

    if (sort === "low-high") {
      result.sort((a, b) => a.price - b.price);
    } else if (sort === "high-low") {
      result.sort((a, b) => b.price - a.price);
    }

    return result;
  }, [products, search, category, sort]);

  const pageTitle =
    category === "best-sellers"
      ? "Best Sellers"
      : category === "skin-care"
      ? "Skincare Collection"
      : category === "hair-care"
      ? "Hair Care Collection"
      : category === "kids-care"
      ? "Kids Care Collection"
      : category === "body-care"
      ? "Body Care Collection"
      : category === "gift-sets"
      ? "Gift Sets Collection"
      : "All Products";

  return (
    <section className="min-h-screen bg-[#F5F3E9] px-5 py-24 md:px-10 lg:px-16">
      <div className="mx-auto max-w-[1500px]">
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

        <div className="mb-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="w-full rounded-full border border-[#102819]/20 bg-[#FBFAF5] px-6 py-4 text-sm text-[#102819] outline-none transition focus:border-[#718B50] lg:max-w-sm"
          />

          <div className="flex flex-wrap gap-2">
            {categories.map((item) => (
              <button
                key={item.value}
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

        {loading && (
          <p className="py-16 text-center text-sm text-[#718071]">
            Loading products...
          </p>
        )}

        {error && (
          <p className="py-16 text-center text-sm text-red-500">
            {error}
          </p>
        )}

        {!loading && !error && (
          <>
            <div className="mb-6">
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
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
};

export default AllProducts;

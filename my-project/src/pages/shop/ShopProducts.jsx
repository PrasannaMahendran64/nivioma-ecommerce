
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { FiArrowUpRight } from "react-icons/fi";

import ProductCard from "../../Components/product/ProductCard";
import useProducts from "../../hooks/useProducts";

const ShowProducts = ({
  category = "Best Sellers",
  title,
  description,
  onAddToCart,
  limit,
}) => {
  const { products, loading, error } = useProducts();

  const categorySlug =
    category === "Best Sellers"
      ? "best-sellers"
      : category.toLowerCase().trim().replace(/\s+/g, "-");

  const filteredProducts = products.filter((product) => {
    if (categorySlug === "best-sellers") {
      return product.isFeatured === true;
    }

    if (categorySlug === "all") {
      return true;
    }

    const categoryName =
      typeof product.category === "object"
        ? product.category?.name
        : product.category;

    const categoryValue = categoryName
      ?.toLowerCase()
      .trim()
      .replace(/\s+/g, "-");

    const subcategoryValue = product.subcategory
      ?.toLowerCase()
      .trim()
      .replace(/\s+/g, "-");

    return (
      categoryValue === categorySlug ||
      subcategoryValue === categorySlug
    );
  });

  const displayedProducts =
    typeof limit === "number"
      ? filteredProducts.slice(0, limit)
      : filteredProducts;

  const viewAllUrl =
    categorySlug === "all"
      ? "/shop"
      : `/shop?category=${encodeURIComponent(categorySlug)}`;

  return (
    <section className="relative overflow-hidden bg-[#F5F3E9] px-5 py-20 md:px-10 md:py-28 lg:px-16">
      <div className="mx-auto max-w-[1500px]">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="mb-10 text-center"
        >
          <span className="text-xs font-semibold uppercase tracking-[3px] text-[#718B50]">
            Customer Favourites
          </span>

          <h2 className="mt-5 font-serif text-4xl text-[#102819] sm:text-5xl lg:text-6xl">
            {title || category}
          </h2>

          <p className="mx-auto mt-4 max-w-[500px] text-sm leading-7 text-[#718071]">
            {description || `Explore our ${category} collection.`}
          </p>
        </motion.div>

        {loading && (
          <p className="py-10 text-center text-sm text-[#718071]">
            Loading products...
          </p>
        )}

        {error && (
          <p className="py-10 text-center text-sm text-red-500">
            {error}
          </p>
        )}

        {!loading && !error && (
          <>
            <div className="mb-6">
              <p className="text-xs text-[#899181]">
                Showing {displayedProducts.length} products
              </p>
            </div>

            {displayedProducts.length > 0 ? (
              <motion.div
                layout
                className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
              >
                {displayedProducts.map((product) => (
                  <motion.div
                    layout
                    key={product._id}
                    initial={{ opacity: 0, y: 25 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.45 }}
                  >
                    <ProductCard
                      product={product}
                      onAddToCart={onAddToCart}
                    />
                  </motion.div>
                ))}
              </motion.div>
            ) : (
              <div className="py-16 text-center">
                <h3 className="font-serif text-2xl text-[#102819]">
                  No Products Found
                </h3>

                <p className="mt-3 text-sm text-[#718071]">
                  No products available in this collection.
                </p>
              </div>
            )}

            {typeof limit === "number" &&
              filteredProducts.length > limit && (
                <div className="mt-14 flex justify-center">
                  <Link
                    to={viewAllUrl}
                    className="flex items-center gap-3 rounded-full border border-[#102819]/30 px-8 py-4 text-xs font-semibold uppercase tracking-[2px] text-[#102819] transition-all hover:bg-[#102819] hover:text-white"
                  >
                    View All
                    <FiArrowUpRight size={17} />
                  </Link>
                </div>
              )}
          </>
        )}
      </div>
    </section>
  );
};

export default ShowProducts;

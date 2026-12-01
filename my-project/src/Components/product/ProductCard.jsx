
import { Link , useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

import {
  FiHeart,
  FiShoppingBag,
  FiArrowUpRight,
  FiStar,
} from "react-icons/fi";

import toast from "react-hot-toast";

import {
  getWishlist,
  addToCart,
  addToWishlist,
  removeWishlistItem,
} from "../../services/shoppingApi";
import { BACKEND_URL as API } from "../../utils/constants";

const getImage = (product) => {
  const image =
    product?.images?.[0]?.url ||
    product?.images?.[0] ||
    product?.image?.url ||
    product?.image ||
    "";

  if (!image || typeof image !== "string") {
    return "/products/placeholder.png";
  }

  if (image.startsWith("http")) return image;

  return `${API}${image.startsWith("/") ? "" : "/"}${image}`;
};

const ProductCard = ({ product, onAddToCart }) => {
   const navigate = useNavigate();
  const [isWishlisted, setIsWishlisted] = useState(
    Boolean(product?.isWishlisted)
  );

  const [isAdded, setIsAdded] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [cartLoading, setCartLoading] = useState(false);

  // =========================
  // SYNC WISHLIST WITH BACKEND
  // =========================

  useEffect(() => {
    let mounted = true;

    const syncWishlist = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          setIsWishlisted(Boolean(product?.isWishlisted));
          return;
        }

        const res = await getWishlist();

        const wishlistData =
          res.data?.wishlist ||
          res.data?.data ||
          res.data?.items ||
          [];

        const products = Array.isArray(wishlistData)
          ? wishlistData
          : wishlistData?.items || [];

        const exists = products.some((item) => {
          const wishlistProduct =
            item.product ||
            item;

          const id =
            wishlistProduct?._id ||
            wishlistProduct?.id;

          return String(id) === String(product?._id);
        });

        if (mounted) {
          setIsWishlisted(exists);
        }
      } catch (error) {
        console.error("Wishlist sync error:", error);
      }
    };

    syncWishlist();

    return () => {
      mounted = false;
    };
  }, [product?._id, product?.isWishlisted]);

  // =========================
  // PRODUCT DETAILS
  // =========================

  const categoryName =
    typeof product?.category === "object"
      ? product.category?.name
      : product?.category ||
        product?.subcategory ||
        "";

  const oldPrice = Number(product?.compareAtPrice || 0);
  const currentPrice = Number(product?.price || 0);

  const stock = Number(
    product?.stock ??
      product?.countInStock ??
      0
  );

  const image = getImage(product);

  // =========================
  // ADD TO CART
  // =========================

  
const handleAddToCart = async () => {
  // Check login before calling the cart API
  const token = localStorage.getItem("token");

  if (!token) {
    toast.error("Please login first to add products to your bag.");

    navigate("/login", {
      state: {
        from: window.location.pathname,
      },
    });

    return;
  }

  if (!product?._id) {
    toast.error("Product information is missing.");
    return;
  }

  if (stock <= 0) {
    toast.error("This product is currently out of stock.");
    return;
  }

  if (cartLoading) return;

  try {
    setCartLoading(true);

    if (onAddToCart) {
      await onAddToCart(product, 1);
    } else {
      await addToCart(product._id, 1);
    }

    setIsAdded(true);
    toast.success(`${product.name} added to your bag!`);

    window.dispatchEvent(new Event("cartUpdated"));

    setTimeout(() => {
      setIsAdded(false);
    }, 1800);
  } catch (error) {
    console.error("Add to cart error:", error);

    toast.error(
      error.response?.data?.message ||
        "Unable to add product to cart."
    );
  } finally {
    setCartLoading(false);
  }
};


  // =========================
  // WISHLIST
  // =========================

 const handleWishlist = async () => {
  if (!product?._id) {
    toast.error("Product information is missing.");
    return;
  }

  if (!localStorage.getItem("token")) {
    toast.error("Please login to use your wishlist.");
    return;
  }

  if (wishlistLoading) return;

  try {
    setWishlistLoading(true);

    if (isWishlisted) {
      await removeWishlistItem(product._id);

      setIsWishlisted(false);
      toast.success("Removed from wishlist.");
    } else {
      await addToWishlist(product._id);

      setIsWishlisted(true);
      toast.success("Added to wishlist.");
    }

    window.dispatchEvent(new Event("wishlistUpdated"));
  } catch (error) {
    console.error("Wishlist error:", error.response?.data || error);

    toast.error(
      error.response?.data?.message ||
        "Unable to update wishlist."
    );
  } finally {
    setWishlistLoading(false);
  }
};

  // =========================
  // UI
  // =========================

  return (
    <article className="group relative">

      {/* PRODUCT IMAGE */}

      <div className="relative overflow-hidden rounded-[24px] bg-[#EAEDE1]">

        <Link
          to={`/product/${product.slug}`}
          className="relative block overflow-hidden"
        >
          <div className="relative flex h-[320px] items-center justify-center overflow-hidden p-8 sm:h-[370px]">

            <div className="absolute h-[220px] w-[220px] rounded-full bg-[#D8E2CB] transition-transform duration-700 group-hover:scale-125 sm:h-[260px] sm:w-[260px]" />

            <img
              src={image}
              alt={product.name}
              loading="lazy"
              onError={(e) => {
                e.currentTarget.src =
                  "/products/placeholder.png";
              }}
              className="relative z-10 h-full w-full object-contain transition-transform duration-700 ease-out group-hover:scale-110"
            />

            {product.tag && (
              <span className="absolute left-4 top-4 z-20 rounded-full bg-[#F8F7EF] px-3 py-2 text-[9px] font-semibold uppercase tracking-[1.5px] text-[#526B3E]">
                {product.tag}
              </span>
            )}

            {/* DISCOVER */}

            <div className="absolute bottom-4 left-4 right-4 z-20 flex translate-y-3 items-center justify-between rounded-full bg-[#F8F7EF]/95 px-5 py-3 opacity-0 backdrop-blur-sm transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
              <span className="text-[10px] font-semibold uppercase tracking-[2px] text-[#102819]">
                Discover Product
              </span>

              <FiArrowUpRight
                size={17}
                className="text-[#102819]"
              />
            </div>
          </div>
        </Link>

        {/* WISHLIST BUTTON */}

        <button
          type="button"
          onClick={handleWishlist}
          disabled={wishlistLoading}
          aria-label={
            isWishlisted
              ? "Remove from wishlist"
              : "Add to wishlist"
          }
          className={`absolute right-4 top-4 z-30 flex h-10 w-10 items-center justify-center rounded-full border border-white/60 bg-white/70 backdrop-blur-md transition-all duration-300 hover:scale-110 disabled:opacity-50 ${
            isWishlisted
              ? "text-[#B94B4B]"
              : "text-[#52634F]"
          }`}
        >
          <FiHeart
            size={17}
            fill={
              isWishlisted
                ? "currentColor"
                : "none"
            }
          />
        </button>

      </div>

      {/* PRODUCT INFORMATION */}

      <div className="px-2 pt-5">

        <div className="flex items-center justify-between">

          <p className="text-[9px] font-semibold uppercase tracking-[2px] text-[#829176]">
            {categoryName}
          </p>

          {product.rating != null && (
            <div className="flex items-center gap-1 text-[#C48B32]">
              <FiStar
                size={12}
                fill="currentColor"
              />

              <span className="text-[11px] font-medium text-[#6B7564]">
                {product.rating}
              </span>
            </div>
          )}

        </div>

        <Link to={`/product/${product.slug}`}>
          <h3 className="mt-2 font-serif text-xl leading-snug text-[#102819] transition-colors duration-300 hover:text-[#718B50]">
            {product.name}
          </h3>
        </Link>

        {product.reviews != null && (
          <p className="mt-1 text-[10px] text-[#899181]">
            {product.reviews} reviews
          </p>
        )}

        {/* PRICE */}

        <div className="mt-4 flex flex-wrap items-center gap-3">

          <span className="text-base font-semibold text-[#102819]">
            ₹{currentPrice.toLocaleString("en-IN")}
          </span>

          {oldPrice > currentPrice && (
            <>
              <span className="text-xs text-[#A0A496] line-through">
                ₹{oldPrice.toLocaleString("en-IN")}
              </span>

              <span className="text-[9px] font-semibold uppercase tracking-wider text-[#718B50]">
                Save ₹
                {(oldPrice - currentPrice).toLocaleString("en-IN")}
              </span>
            </>
          )}

        </div>

        {/* ADD TO CART */}

        <button
          type="button"
          onClick={handleAddToCart}
          disabled={stock <= 0 || cartLoading}
          className={`mt-5 flex w-full items-center justify-center gap-2 rounded-full px-5 py-4 text-[10px] font-semibold uppercase tracking-[2px] transition-all duration-500 ${
            stock <= 0
              ? "cursor-not-allowed bg-gray-300 text-gray-600"
              : isAdded
              ? "bg-[#DCE9C5] text-[#102819]"
              : "bg-[#102819] text-[#F8F7EF] hover:bg-[#527342]"
          }`}
        >

          <FiShoppingBag size={15} />

          <span>
            {stock <= 0
              ? "Out of Stock"
              : cartLoading
              ? "Adding..."
              : isAdded
              ? "Added Successfully"
              : "Add to Bag"}
          </span>

          <FiArrowUpRight
            size={14}
            className={`transition-transform duration-300 ${
              isAdded ? "rotate-45" : ""
            }`}
          />

        </button>

      </div>

    </article>
  );
};

export default ProductCard;

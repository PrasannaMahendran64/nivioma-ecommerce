
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  FiHeart,
  FiPlus,
  FiMinus,
  FiArrowUpRight,
  FiChevronDown,
  FiShoppingBag,
} from "react-icons/fi";
import toast from "react-hot-toast";
import { addToCart as addCartItem } from "../../services/shoppingApi";

import { getProductBySlug, getProducts } from "../../data/products";
import { API_URL } from "../../utils/constants";
// Backend image base URL
const API = import.meta.env.VITE_IMAGE_BASE_URL ||
  API_URL.replace(/\/api\/?$/, "");

// Product image URL helper
const imageUrl = (image) => {
  if (!image) return "/placeholder-product.png";

  // Handle MongoDB image objects
  if (typeof image === "object") {
    image =
      image.url ||
      image.path ||
      image.filename ||
      image.file ||
      "";
  }

  if (typeof image !== "string" || !image.trim()) {
    return "/placeholder-product.png";
  }

  image = image.trim();

  // Already a complete URL
  if (/^https?:\/\//i.test(image)) {
    return image;
  }

  // Remove leading slash
  const cleanImage = image.replace(/^\/+/, "");

  // Backend uploads folder
  if (cleanImage.startsWith("uploads/")) {
    return `${API}/${cleanImage}`;
  }

  // Image filename or products/filename
  return `${API}/uploads/${cleanImage}`;
};  

const price = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const arrayValue = (value) => {
  if (Array.isArray(value)) return value;

  if (typeof value === "string" && value.trim()) {
    return value.split(",").map((item) => item.trim());
  }

  return [];
};

const categoryName = (category) =>
  typeof category === "object"
    ? category?.name || "Botanical Care"
    : category || "Botanical Care";

const FAQAccordion = ({ faq }) => {
  const [open, setOpen] = useState(null);

  return (
    <div className="divide-y divide-[#D9DFD2]">
      {faq.map((item, index) => (
        <div key={index}>
          <button
            onClick={() => setOpen(open === index ? null : index)}
            className="flex w-full items-center justify-between gap-6 py-6 text-left"
          >
            <span className="text-sm font-medium text-[#102819] md:text-base">
              {item.question}
            </span>

            <FiChevronDown
              className={`shrink-0 transition duration-300 ${
                open === index ? "rotate-180" : ""
              }`}
            />
          </button>

          <div
            className={`grid transition-all duration-300 ${
              open === index
                ? "grid-rows-[1fr]"
                : "grid-rows-[0fr]"
            }`}
          >
            <div className="overflow-hidden">
              <p className="pb-6 text-sm leading-7 text-[#687565]">
                {item.answer}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

const ProductDetails = ({ onAddToCart }) => {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const [wishlist, setWishlist] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  // --------------------------------------------------
  // LOAD PRODUCT
  // --------------------------------------------------

  useEffect(() => {
    let mounted = true;

    const loadProduct = async () => {
      try {
        setLoading(true);

        const res = await getProductBySlug(slug);

        const data =
          res?.data?.product ??
          res?.data?.data ??
          res?.data;

        if (!data) {
          if (mounted) setProduct(null);
          return;
        }

        if (mounted) {
          setProduct(data);
          setSelectedImage(0);
          setQuantity(1);
        }

        const allRes = await getProducts();

        const all =
          allRes?.data?.products ??
          allRes?.data?.data ??
          allRes?.data;

        if (mounted && Array.isArray(all)) {
          const categoryId =
            data.category?._id || data.category;

          const relatedProducts = all
            .filter((item) => {
              const id = item.category?._id || item.category;

              return (
                item._id !== data._id &&
                String(id) === String(categoryId)
              );
            })
            .slice(0, 4);

          setRelated(relatedProducts);
        }
      } catch (error) {
        console.error("Product loading error:", error);

        if (mounted) {
          toast.error("Unable to load product");
          setProduct(null);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadProduct();

    return () => {
      mounted = false;
    };
  }, [slug]);

  // --------------------------------------------------
  // SYNC WISHLIST WITH BACKEND
  // --------------------------------------------------

  useEffect(() => {
    if (!product?._id) return;

    let mounted = true;
    const token = localStorage.getItem("token");

    // Guests can use the page, but wishlist is account-based.
    if (!token) {
      setWishlist(false);
      return;
    }

    const loadWishlistStatus = async () => {
      try {
        const response = await fetch(`${API}/api/wishlist/`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!response.ok) {
          if (response.status === 401 || response.status === 403) return;
          throw new Error("Unable to load wishlist");
        }

        const data = await response.json();
        const wishlistProducts = data.products || data.wishlist?.products || [];
        const isSaved = Array.isArray(wishlistProducts) && wishlistProducts.some((item) => {
          const savedProductId = item?._id || item?.productId || item;
          return String(savedProductId) === String(product._id);
        });

        if (mounted) setWishlist(isSaved);
      } catch (error) {
        console.error("Wishlist status error:", error);
      }
    };

    loadWishlistStatus();

    return () => { mounted = false; };
  }, [product?._id]);


  // --------------------------------------------------
  // LOADING
  // --------------------------------------------------

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#F8F7EF]">
        <div className="text-center">
          <div className="mx-auto mb-5 h-10 w-10 animate-spin rounded-full border border-[#102819] border-t-transparent" />

          <p className="text-[10px] tracking-[2px] text-[#829176]">
            PREPARING YOUR EXPERIENCE
          </p>
        </div>
      </div>
    );
  }

  // --------------------------------------------------
  // PRODUCT NOT FOUND
  // --------------------------------------------------

  if (!product) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center bg-[#F8F7EF] px-6 text-center">
        <h1 className="font-serif text-4xl text-[#102819]">
          Product not found
        </h1>

        <p className="mt-4 text-sm text-[#687565]">
          This product may no longer be available.
        </p>

        <Link
          to="/shop"
          className="mt-8 rounded-full bg-[#102819] px-8 py-4 text-[10px] uppercase tracking-[2px] text-white transition hover:bg-[#527342]"
        >
          Back to shop
        </Link>
      </div>
    );
  }

  // --------------------------------------------------
  // PRODUCT DATA
  // --------------------------------------------------

  const images = product.images?.length
    ? product.images
    : product.image
      ? [product.image]
      : [];

  const benefits = arrayValue(product.benefits);
  const skinTypes = arrayValue(product.skinTypes);
  const concerns = arrayValue(product.skinConcerns);
  const ingredients = arrayValue(product.ingredients);
  const howToUse = arrayValue(product.howToUse);

  const faq = Array.isArray(product.FAQ)
    ? product.FAQ.filter(
        (item) => item.question && item.answer
      )
    : [];

  const stock = Math.max(0, Number(product.stock || 0));

  const discount =
    product.compareAtPrice > product.price
      ? Math.round(
          ((product.compareAtPrice - product.price) /
            product.compareAtPrice) *
            100
        )
      : 0;

// --------------------------------------------------
// ADD TO CART
// --------------------------------------------------

const addToCart = async () => {
  if (stock <= 0) {
    toast.error("This product is out of stock");
    return;
  }

  if (quantity > stock) {
    toast.error("Requested quantity exceeds available stock");
    return;
  }

  try {
    await addCartItem(product._id, quantity);

    window.dispatchEvent(new Event("cartUpdated"));

    toast.success(`${product.name} added to your bag!`);
  } catch (error) {
    console.error("Add to cart error:", error);

    toast.error(
      error.response?.data?.message ||
        error.message ||
        "Unable to add product to cart"
    );
  }
};

// --------------------------------------------------
// BUY NOW
// --------------------------------------------------

const buyNow = async () => {
  if (stock <= 0) {
    toast.error("This product is out of stock");
    return;
  }

  if (quantity > stock) {
    toast.error("Requested quantity exceeds available stock");
    return;
  }

  try {
    await addCartItem(product._id, quantity);

    window.dispatchEvent(new Event("cartUpdated"));

    toast.success("Proceeding to checkout");

    navigate("/checkout");
  } catch (error) {
    console.error("Buy now error:", error);

    toast.error(
      error.response?.data?.message ||
        error.message ||
        "Unable to proceed"
    );
  }
};

  // --------------------------------------------------
  // WISHLIST
  // --------------------------------------------------

  const toggleWishlist = async () => {
    if (wishlistLoading) return;

    const token = localStorage.getItem("token");

    if (!token) {
      toast.error("Please login to use your wishlist");
      navigate("/login");
      return;
    }

    try {
      setWishlistLoading(true);

      const productId = product._id;

      if (wishlist) {
        const response = await fetch(
          `${API}/api/wishlist/${productId}`,
          {
            method: "DELETE",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to remove from wishlist"
          );
        }

        setWishlist(false);
        window.dispatchEvent(
          new Event("wishlistUpdated")
        );

        toast.success("Removed from wishlist");
      } else {
        const response = await fetch(
          `${API}/api/wishlist/`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              productId,
            }),
          }
        );

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to add to wishlist"
          );
        }

        setWishlist(true);

        window.dispatchEvent(
          new Event("wishlistUpdated")
        );

        toast.success("Added to wishlist");
      }
    } catch (error) {
      console.error("Wishlist error:", error);
      toast.error(error.message || "Wishlist error");
    } finally {
      setWishlistLoading(false);
    }
  };

  // --------------------------------------------------
  // PRODUCT PAGE
  // --------------------------------------------------

  return (
    <main className="overflow-hidden bg-[#F8F7EF] font-sans text-[#102819]">

      {/* BREADCRUMB */}

      <div className="px-5 py-6 md:px-10 lg:px-16">
        <div className="flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-[1.5px] text-[#829176]">
          <Link
            to="/"
            className="transition hover:text-[#102819]"
          >
            Home
          </Link>

          <span>/</span>

          <Link
            to="/shop"
            className="transition hover:text-[#102819]"
          >
            Shop
          </Link>

          <span>/</span>

          <span>{categoryName(product.category)}</span>
        </div>
      </div>

      {/* PRODUCT HERO */}

      <section className="px-5 pb-20 md:px-10 lg:px-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">

          {/* GALLERY */}

          <div className="lg:col-span-7">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-12">

              {/* DESKTOP THUMBNAILS */}

              {images.length > 1 && (
                <div className="hidden md:col-span-2 md:flex md:flex-col md:gap-3">
                  {images.map((img, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImage(index)}
                      className={`aspect-square overflow-hidden bg-[#EAEDE1] transition ${
                        selectedImage === index
                          ? "ring-1 ring-[#102819]"
                          : "opacity-70 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={imageUrl(img)}
                        alt={`${product.name} ${index + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}

              {/* MAIN IMAGE */}

              <div
                className={`relative overflow-hidden rounded-[24px] bg-[#EAEDE1] ${
                  images.length > 1
                    ? "md:col-span-10"
                    : "md:col-span-12"
                }`}
              >
                <div className="relative flex aspect-[4/5] items-center justify-center p-8 sm:p-12">
                  <div className="absolute h-[65%] w-[65%] rounded-full bg-[#D8E2CB]" />

                  {images[selectedImage] ? (
                    <img
                      src={imageUrl(images[selectedImage])}
                      alt={product.name}
                      className="relative z-10 h-full w-full object-contain transition duration-700 hover:scale-[1.04]"
                    />
                  ) : (
                    <p className="text-sm text-[#829176]">
                      Image unavailable
                    </p>
                  )}

                  {/* BRAND */}

                  <span className="absolute left-5 top-5 z-20 rounded-full bg-[#F8F7EF] px-4 py-2 text-[9px] font-medium uppercase tracking-[1.5px]">
                    {product.brand || "Nivioma"}
                  </span>

                  {/* DISCOUNT */}

                  {discount > 0 && (
                    <span className="absolute bottom-5 left-5 z-20 rounded-full bg-[#102819] px-4 py-3 text-[10px] font-medium uppercase tracking-widest text-white">
                      Save {discount}%
                    </span>
                  )}

                  {/* WISHLIST */}

                  <button
                    onClick={toggleWishlist}
                    disabled={wishlistLoading}
                    aria-label="Toggle wishlist"
                    className={`absolute right-5 top-5 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-[#F8F7EF] transition hover:scale-110 disabled:opacity-50 ${
                      wishlist
                        ? "text-[#B94B4B]"
                        : "text-[#102819]"
                    }`}
                  >
                    <FiHeart
                      size={18}
                      fill={wishlist ? "currentColor" : "none"}
                    />
                  </button>
                </div>
              </div>

              {/* MOBILE THUMBNAILS */}

              {images.length > 1 && (
                <div className="flex gap-3 overflow-x-auto md:hidden">
                  {images.map((img, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImage(index)}
                      className={`w-20 shrink-0 overflow-hidden rounded-xl bg-[#EAEDE1] ${
                        selectedImage === index
                          ? "ring-1 ring-[#102819]"
                          : "opacity-70"
                      }`}
                    >
                      <div className="aspect-square">
                        <img
                          src={imageUrl(img)}
                          alt={`${product.name} thumbnail`}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* PRODUCT INFORMATION */}

          <div className="lg:col-span-5 lg:sticky lg:top-24 lg:self-start">

            {/* EYEBROW */}

            <div className="mb-5 flex items-center gap-3">
              <div className="h-px w-8 bg-[#718B50]" />

              <span className="text-[9px] font-semibold uppercase tracking-[2px] text-[#829176]">
                Botanical skincare
              </span>
            </div>

            {/* TITLE */}

            <h1 className="font-serif text-3xl leading-snug text-[#102819] sm:text-4xl lg:text-5xl">
              {product.name}
            </h1>

            {/* DESCRIPTION */}

            <p className="mt-5 max-w-lg text-sm leading-7 text-[#687565]">
              {product.shortDescription}
            </p>

            {/* PRICE */}

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <span className="text-lg font-semibold text-[#102819]">
                {price(product.price)}
              </span>

              {product.compareAtPrice > product.price && (
                <span className="text-sm text-[#A0A496] line-through">
                  {price(product.compareAtPrice)}
                </span>
              )}

              {discount > 0 && (
                <span className="rounded-full bg-[#EAEDE1] px-3 py-1 text-[10px] font-semibold text-[#718B50]">
                  {discount}% OFF
                </span>
              )}
            </div>

            {/* PRODUCT HIGHLIGHTS */}

            <div className="my-8 grid grid-cols-3 border-y border-[#E5E2D9]">
              <div className="py-5 pr-3">
                <p className="mb-2 text-[9px] font-semibold uppercase tracking-[1.5px] text-[#829176]">
                  Weight
                </p>

                <p className="text-sm">
                  {product.weight || "N/A"}
                </p>
              </div>

              <div className="border-x border-[#E5E2D9] px-3 py-5">
                <p className="mb-2 text-[9px] font-semibold uppercase tracking-[1.5px] text-[#829176]">
                  Texture
                </p>

                <p className="text-sm">
                  {product.texture || "N/A"}
                </p>
              </div>

              <div className="py-5 pl-3">
                <p className="mb-2 text-[9px] font-semibold uppercase tracking-[1.5px] text-[#829176]">
                  Skin
                </p>

                <p className="text-sm">
                  {skinTypes.length
                    ? skinTypes[0]
                    : "All types"}
                </p>
              </div>
            </div>

            {/* STOCK */}

            <div className="mb-6 flex items-center gap-2">
              <span
                className={`h-2 w-2 rounded-full ${
                  stock > 0
                    ? "bg-[#718B50]"
                    : "bg-red-500"
                }`}
              />

              <p className="text-xs text-[#687565]">
                {stock > 0
                  ? stock <= 5
                    ? `Only ${stock} left in stock`
                    : "Available for purchase"
                  : "Out of stock"}
              </p>
            </div>

            {/* QUANTITY */}

            <div className="mb-5 flex items-center justify-between">
              <span className="text-[10px] font-semibold uppercase tracking-[1.5px]">
                Quantity
              </span>

              <div className="flex items-center rounded-full border border-[#E5E2D9]">
                <button
                  onClick={() =>
                    setQuantity(Math.max(1, quantity - 1))
                  }
                  disabled={quantity <= 1}
                  className="p-3 transition hover:text-[#718B50] disabled:opacity-30"
                  aria-label="Decrease quantity"
                >
                  <FiMinus size={14} />
                </button>

                <span className="min-w-10 text-center text-sm">
                  {quantity}
                </span>

                <button
                  onClick={() =>
                    setQuantity(
                      Math.min(stock, quantity + 1)
                    )
                  }
                  disabled={quantity >= stock}
                  className="p-3 transition hover:text-[#718B50] disabled:opacity-30"
                  aria-label="Increase quantity"
                >
                  <FiPlus size={14} />
                </button>
              </div>
            </div>

            {/* ADD TO BAG */}

            <button
              onClick={addToCart}
              disabled={stock <= 0}
              className="group flex w-full items-center justify-between rounded-full bg-[#102819] px-6 py-5 text-[10px] font-semibold uppercase tracking-[2px] text-[#F8F7EF] transition duration-300 hover:bg-[#527342] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <span className="flex items-center gap-3">
                <FiShoppingBag size={16} />
                Add to bag
              </span>

              <span>{price(product.price * quantity)}</span>
            </button>

            {/* BUY NOW */}

            <button
              onClick={buyNow}
              disabled={stock <= 0}
              className="mt-3 w-full rounded-full border border-[#102819] px-6 py-5 text-[10px] font-semibold uppercase tracking-[2px] transition duration-300 hover:bg-[#EAEDE1] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Buy now
            </button>

            {/* TRUST POINTS */}

            <div className="mt-8 grid grid-cols-3 gap-3">
              {[
                "Botanical care",
                "Daily ritual",
                "Thoughtful formula",
              ].map((item, index) => (
                <div
                  key={index}
                  className="rounded-2xl bg-[#EAEDE1] px-3 py-5 text-center"
                >
                  <div className="mb-2 text-lg text-[#718B50]">
                    {["✳", "◌", "✧"][index]}
                  </div>

                  <p className="text-[9px] leading-4 text-[#52634F]">
                    {item}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* PRODUCT STORY */}

      <section className="bg-[#102819] px-5 py-20 text-[#F8F7EF] md:px-10 md:py-28 lg:px-16">
        <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="mb-6 text-[9px] uppercase tracking-[2.5px] text-[#A8BD90]">
              01 / Product story
            </p>

            <h2 className="font-serif text-4xl leading-tight md:text-6xl">
              Nature,
              <br />
              thoughtfully
              <br />
              <span className="italic text-[#B6C8A2]">
                nurtured.
              </span>
            </h2>
          </div>

          <div className="md:col-span-7 md:pt-16">
            <p className="whitespace-pre-line text-sm leading-8 text-[#D0D9C9] md:text-base">
              {product.description ||
                product.shortDescription ||
                "Discover a thoughtful skincare ritual."}
            </p>

            {product.tags?.length > 0 && (
              <div className="mt-10 flex flex-wrap gap-3">
                {product.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="rounded-full border border-[#5E755F] px-4 py-2 text-xs text-[#D0D9C9]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* BENEFITS */}

      {benefits.length > 0 && (
        <section className="px-5 py-20 md:px-10 md:py-28 lg:px-16">
          <div className="mx-auto max-w-7xl">
            <p className="mb-5 text-[9px] uppercase tracking-[2.5px] text-[#718B50]">
              02 / The goodness
            </p>

            <div className="mb-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <h2 className="font-serif text-4xl leading-tight text-[#102819] md:text-6xl">
                Benefits that
                <br />
                <span className="italic">
                  speak for themselves.
                </span>
              </h2>

              <p className="max-w-sm text-sm leading-7 text-[#687565]">
                A thoughtful addition to your everyday skincare routine.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {benefits.map((benefit, index) => (
                <div
                  key={index}
                  className="flex min-h-52 flex-col justify-between rounded-2xl bg-[#EAEDE1] p-8 transition duration-300 hover:bg-[#DDE4D3]"
                >
                  <span className="font-serif text-3xl text-[#718B50]">
                    0{index + 1}
                  </span>

                  <p className="mt-8 text-base leading-7 text-[#102819]">
                    {benefit}
                  </p>

                  <div className="mt-6 h-px w-8 bg-[#718B50] transition-all duration-500 hover:w-16" />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* INGREDIENTS */}

      <section className="bg-[#EAEDE1] px-5 py-20 md:px-10 md:py-28 lg:px-16">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-10 md:grid-cols-12">
            <div className="md:col-span-4">
              <p className="mb-5 text-[9px] uppercase tracking-[2.5px] text-[#718B50]">
                03 / Ingredients
              </p>

              <h2 className="font-serif text-4xl leading-tight text-[#102819] md:text-6xl">
                Nature&apos;s
                <br />
                <span className="italic">essentials.</span>
              </h2>

              <p className="mt-6 text-sm leading-7 text-[#687565]">
                Explore the ingredients that make up this product.
              </p>
            </div>

            <div className="md:col-span-8">
              {ingredients.length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {ingredients.map((ingredient, index) => {
                    const name =
                      typeof ingredient === "object"
                        ? ingredient.name
                        : ingredient;

                    const info = product.ingredientDetails?.find(
                      (item) =>
                        item.name?.toLowerCase() ===
                        name?.toLowerCase()
                    );

                    return (
                      <div
                        key={index}
                        className="rounded-2xl bg-[#F8F7EF] p-7 md:p-9"
                      >
                        <span className="text-[9px] uppercase tracking-[2px] text-[#718B50]">
                          Botanical {index + 1}
                        </span>

                        <h3 className="mt-4 font-serif text-2xl text-[#102819]">
                          {name}
                        </h3>

                        {info?.type && (
                          <p className="mb-3 mt-3 text-[10px] uppercase tracking-[1.5px] text-[#718B50]">
                            {info.type}
                          </p>
                        )}

                        <p className="text-sm leading-7 text-[#687565]">
                          {info?.benefit ||
                            "An ingredient included in this product formula."}
                        </p>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-2xl bg-[#F8F7EF] p-8 text-sm text-[#687565]">
                  Ingredients will be updated soon.
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* SKIN COMPATIBILITY */}

      {(skinTypes.length > 0 || concerns.length > 0) && (
        <section className="px-5 py-20 md:px-10 md:py-28 lg:px-16">
          <div className="mx-auto max-w-7xl">
            <p className="mb-5 text-[9px] uppercase tracking-[2.5px] text-[#718B50]">
              04 / Skin compatibility
            </p>

            <h2 className="mb-12 font-serif text-4xl text-[#102819] md:text-5xl">
              A ritual for <span className="italic">your skin.</span>
            </h2>

            <div className="grid gap-10 md:grid-cols-2">
              {skinTypes.length > 0 && (
                <div>
                  <h3 className="mb-6 text-[10px] font-semibold uppercase tracking-[2px]">
                    Suitable skin types
                  </h3>

                  <div className="flex flex-wrap gap-3">
                    {skinTypes.map((type, index) => (
                      <span
                        key={index}
                        className="rounded-full bg-[#EAEDE1] px-5 py-4 text-sm"
                      >
                        {type}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {concerns.length > 0 && (
                <div>
                  <h3 className="mb-6 text-[10px] font-semibold uppercase tracking-[2px]">
                    Skin concerns
                  </h3>

                  <div className="flex flex-wrap gap-3">
                    {concerns.map((concern, index) => (
                      <span
                        key={index}
                        className="rounded-full bg-[#EAEDE1] px-5 py-4 text-sm"
                      >
                        {concern}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* HOW TO USE */}

      <section className="bg-[#102819] px-5 py-20 text-[#F8F7EF] md:px-10 md:py-28 lg:px-16">
        <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <p className="mb-5 text-[9px] uppercase tracking-[2.5px] text-[#A8BD90]">
              05 / Your ritual
            </p>

            <h2 className="font-serif text-4xl leading-tight md:text-6xl">
              Make it
              <br />
              <span className="italic text-[#B6C8A2]">
                a moment.
              </span>
            </h2>
          </div>

          <div className="md:col-span-8">
            {howToUse.length > 0 ? (
              <div className="divide-y divide-[#45614A]">
                {howToUse.map((step, index) => (
                  <div
                    key={index}
                    className="flex gap-8 py-7"
                  >
                    <span className="font-serif text-2xl text-[#A8BD90]">
                      0{index + 1}
                    </span>

                    <p className="text-sm leading-7 text-[#D0D9C9]">
                      {typeof step === "object"
                        ? step.description ||
                          step.step ||
                          JSON.stringify(step)
                        : step}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm leading-7 text-[#D0D9C9]">
                Follow the product instructions provided on the packaging.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* PRODUCT SPECIFICATIONS */}

      <section className="px-5 py-20 md:px-10 md:py-28 lg:px-16">
        <div className="mx-auto max-w-7xl">
          <p className="mb-5 text-[9px] uppercase tracking-[2.5px] text-[#718B50]">
            06 / Product information
          </p>

          <h2 className="mb-12 font-serif text-4xl text-[#102819] md:text-5xl">
            The finer details.
          </h2>

          <div className="grid gap-12 md:grid-cols-2">
            <div className="divide-y divide-[#E5E2D9]">
              {[
                ["Product", product.name],
                ["Brand", product.brand],
                ["SKU", product.SKU],
                ["Category", categoryName(product.category)],
                ["Subcategory", product.subcategory],
                ["Type", product.productType],
                ["Variant", product.variant],
                ["Weight", product.weight],
                ["Age range", product.ageRange],
                ["Application area", product.applicationArea],
                ["Texture", product.texture],
                ["Fragrance", product.fragrance],
                ["Country of origin", product.countryOfOrigin],
              ]
                .filter(([_, value]) => value)
                .map(([label, value]) => (
                  <div
                    key={label}
                    className="flex justify-between gap-6 py-5"
                  >
                    <span className="text-xs text-[#829176]">
                      {label}
                    </span>

                    <span className="text-right text-sm text-[#102819]">
                      {value}
                    </span>
                  </div>
                ))}
            </div>

            <div className="space-y-6">
              {product.warnings && (
                <div className="rounded-2xl bg-[#EAEDE1] p-7">
                  <h3 className="mb-4 text-[10px] font-semibold uppercase tracking-[2px]">
                    Caution
                  </h3>

                  <p className="whitespace-pre-line text-sm leading-7 text-[#687565]">
                    {Array.isArray(product.warnings)
                      ? product.warnings.join("\n")
                      : product.warnings}
                  </p>
                </div>
              )}

              {product.storageInstructions && (
                <div className="rounded-2xl bg-[#EAEDE1] p-7">
                  <h3 className="mb-4 text-[10px] font-semibold uppercase tracking-[2px]">
                    Storage
                  </h3>

                  <p className="text-sm leading-7 text-[#687565]">
                    {product.storageInstructions}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}

      <section className="bg-[#EAEDE1] px-5 py-20 md:px-10 md:py-28 lg:px-16">
        <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <p className="mb-5 text-[9px] uppercase tracking-[2.5px] text-[#718B50]">
              07 / Questions
            </p>

            <h2 className="font-serif text-4xl leading-tight text-[#102819] md:text-6xl">
              Curious?
              <br />
              <span className="italic">We&apos;re here.</span>
            </h2>

            <p className="mt-6 text-sm leading-7 text-[#687565]">
              Everything you might want to know about this product.
            </p>
          </div>

          <div className="md:col-span-8">
            {faq.length > 0 ? (
              <FAQAccordion faq={faq} />
            ) : (
              <div className="border-t border-[#D9DFD2]">
                <p className="py-8 text-sm text-[#687565]">
                  Product FAQs will be updated soon.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* RELATED PRODUCTS */}

      {related.length > 0 && (
        <section className="px-5 py-20 md:px-10 md:py-28 lg:px-16">
          <div className="mx-auto max-w-7xl">
            <div className="mb-12 flex items-end justify-between gap-5">
              <div>
                <p className="mb-5 text-[9px] uppercase tracking-[2.5px] text-[#718B50]">
                  08 / Continue exploring
                </p>

                <h2 className="font-serif text-4xl text-[#102819] md:text-5xl">
                  From the same{" "}
                  <span className="italic">collection.</span>
                </h2>
              </div>

              <Link
                to="/shop"
                className="hidden items-center gap-2 text-[10px] font-semibold uppercase tracking-[1.5px] transition hover:text-[#718B50] md:flex"
              >
                Explore all
                <FiArrowUpRight />
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
              {related.map((item) => (
                <Link
                  key={item._id}
                  to={`/product/${item.slug}`}
                  className="group"
                >
                  <div className="relative overflow-hidden rounded-[20px] bg-[#EAEDE1]">
                    <div className="relative flex aspect-[4/5] items-center justify-center p-6">
                      <div className="absolute h-[70%] w-[70%] rounded-full bg-[#D8E2CB] transition duration-700 group-hover:scale-110" />

                      <img
                        src={imageUrl(
                          item.images?.[0] || item.image
                        )}
                        alt={item.name}
                        className="relative z-10 h-full w-full object-contain transition duration-700 group-hover:scale-105"
                      />

                      <div className="absolute bottom-4 left-4 right-4 z-20 flex translate-y-3 items-center justify-between rounded-full bg-[#F8F7EF]/95 px-4 py-3 opacity-0 backdrop-blur-sm transition duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                        <span className="text-[9px] font-semibold uppercase tracking-[1.5px]">
                          Discover
                        </span>

                        <FiArrowUpRight size={16} />
                      </div>
                    </div>
                  </div>

                  <div className="px-2 pt-4">
                    <p className="text-[9px] font-semibold uppercase tracking-[1.5px] text-[#829176]">
                      {categoryName(item.category)}
                    </p>

                    <h3 className="mt-2 font-serif text-xl leading-snug text-[#102819] transition-colors duration-300 group-hover:text-[#718B50]">
                      {item.name}
                    </h3>

                    <p className="mt-3 text-sm font-semibold text-[#102819]">
                      {price(item.price)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FINAL CTA */}

      <section className="bg-[#102819] px-5 py-16 text-center text-[#F8F7EF]">
        <p className="mb-5 text-[9px] uppercase tracking-[2.5px] text-[#A8BD90]">
          Your skin. Your ritual.
        </p>

        <h2 className="font-serif text-3xl md:text-5xl">
          Let nature be part of your day.
        </h2>

        <Link
          to="/shop"
          className="mt-8 inline-flex items-center gap-3 rounded-full border border-[#A8BD90] px-8 py-4 text-[10px] font-semibold uppercase tracking-[1.5px] transition hover:bg-[#A8BD90] hover:text-[#102819]"
        >
          Explore Nivioma
          <FiArrowUpRight />
        </Link>
      </section>
    </main>
  );
};

export default ProductDetails;

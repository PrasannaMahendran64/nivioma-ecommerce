
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  Heart,
  ShoppingBag,
  ArrowRight,
  Trash2,
  Leaf,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";

import {
  getWishlist,
  removeWishlistItem,
  addToCart,
} from "../../services/shoppingApi";
import { BACKEND_URL as API } from "../../utils/constants";

const getImage = (product) => {
  const image =
    product?.images?.[0]?.url ||
    product?.images?.[0] ||
    product?.image?.url ||
    product?.image ||
    product?.thumbnail ||
    "";

  if (!image || typeof image !== "string") {
    return "/placeholder.png";
  }

  if (image.startsWith("http")) {
    return image;
  }

  if (image.startsWith("/uploads/")) {
    return `${API}${image}`;
  }

  return `${API}/uploads/${image.replace(/^\/+/, "")}`;
};

export default function WishlistDrawer({ open, onClose }) {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(false);
  const [adding, setAdding] = useState(null);
  const [removing, setRemoving] = useState(null);

  const navigate = useNavigate();

  // Fetch wishlist
  const loadWishlist = async () => {
    try {
      setLoading(true);

      const res = await getWishlist();

      // Your backend returns { success: true, products: [] }
      setWishlist(res.data?.products || []);
    } catch (error) {
      console.error("Wishlist fetch error:", error);
      setWishlist([]);
    } finally {
      setLoading(false);
    }
  };

  // Load when drawer opens
  useEffect(() => {
    if (open) {
      loadWishlist();
    }
  }, [open]);

  // Refresh wishlist when an update event is dispatched
  useEffect(() => {
    const handleWishlistUpdate = () => {
      if (open) {
        loadWishlist();
      }
    };

    window.addEventListener("wishlistUpdated", handleWishlistUpdate);

    return () => {
      window.removeEventListener(
        "wishlistUpdated",
        handleWishlistUpdate
      );
    };
  }, [open]);

  // Remove product
  const handleRemove = async (product) => {
    if (!product?._id) return;

    try {
      setRemoving(product._id);

      await removeWishlistItem(product._id);

      setWishlist((prev) =>
        prev.filter((item) => item._id !== product._id)
      );

      window.dispatchEvent(new Event("wishlistUpdated"));

      toast.success("Removed from wishlist");
    } catch (error) {
      console.error("Remove wishlist error:", error);

      toast.error(
        error.response?.data?.message ||
          "Unable to remove item"
      );
    } finally {
      setRemoving(null);
    }
  };

  // Add product to cart
  const handleAddToCart = async (product) => {
    if (!product?._id) return;

    try {
      setAdding(product._id);

      await addToCart(product._id, 1);

      window.dispatchEvent(new Event("cartUpdated"));

      toast.success("Added to your bag");
    } catch (error) {
      console.error("Add to cart error:", error);

      toast.error(
        error.response?.data?.message ||
          "Unable to add to bag"
      );
    } finally {
      setAdding(null);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Overlay */}
          <motion.div
            className="fixed inset-0 z-[100] bg-[#102819]/45 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Drawer */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{
              duration: 0.35,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="fixed right-0 top-0 z-[101] flex h-full w-full max-w-[460px] flex-col bg-[#FAF9F5] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#E6E5DD] px-6 py-5">
              <div>
                <p className="text-[10px] uppercase tracking-[3px] text-[#718B50]">
                  Nivioma
                </p>

                <h2 className="mt-1 font-serif text-2xl text-[#102819]">
                  Your Wishlist
                  <span className="ml-2 font-sans text-xs text-gray-400">
                    ({wishlist.length})
                  </span>
                </h2>
              </div>

              <button
                onClick={onClose}
                className="rounded-full border border-[#E6E5DD] p-2 transition hover:bg-[#EAEDE1]"
              >
                <X size={18} />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {loading ? (
                <div className="flex h-full items-center justify-center">
                  <p className="text-sm text-gray-400">
                    Loading wishlist...
                  </p>
                </div>
              ) : wishlist.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="mb-6 rounded-full bg-[#EAEDE1] p-7">
                    <Heart
                      size={40}
                      strokeWidth={1}
                      className="text-[#527342]"
                    />
                  </div>

                  <h3 className="font-serif text-2xl text-[#102819]">
                    Nothing saved yet
                  </h3>

                  <p className="mt-3 max-w-[250px] text-sm leading-6 text-gray-500">
                    Keep your favourite botanical essentials close.
                  </p>

                  <button
                    onClick={() => {
                      onClose();
                      navigate("/shop");
                    }}
                    className="mt-7 flex items-center gap-3 rounded-full bg-[#102819] px-7 py-4 text-[10px] uppercase tracking-[2px] text-white transition hover:bg-[#527342]"
                  >
                    Discover Skincare
                    <ArrowRight size={15} />
                  </button>
                </div>
              ) : (
                <div className="space-y-5">
                  {wishlist.map((product) => (
                    <div
                      key={product._id}
                      className="flex gap-4 border-b border-[#E6E5DD] pb-5"
                    >
                      {/* Product Image */}
                      <div className="h-[125px] w-[105px] shrink-0 overflow-hidden rounded-xl bg-[#EAEDE1]">
                        <img
                          src={getImage(product)}
                          alt={product.name}
                          onError={(e) => {
                            e.currentTarget.src =
                              "/placeholder.png";
                          }}
                          className="h-full w-full object-cover"
                        />
                      </div>

                      {/* Product Details */}
                      <div className="flex flex-1 flex-col">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-[9px] uppercase tracking-[2px] text-[#718B50]">
                              Botanical skincare
                            </p>

                            <h4 className="mt-1 font-serif text-lg text-[#102819]">
                              {product.name}
                            </h4>
                          </div>

                          <button
                            disabled={removing === product._id}
                            onClick={() =>
                              handleRemove(product)
                            }
                            className="text-gray-400 transition hover:text-red-500 disabled:opacity-50"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>

                        <p className="mt-2 text-sm font-medium text-[#102819]">
                          ₹
                          {Number(
                            product.price || 0
                          ).toLocaleString("en-IN")}
                        </p>

                        {/* Add to Cart */}
                        <button
                          disabled={adding === product._id}
                          onClick={() =>
                            handleAddToCart(product)
                          }
                          className="mt-auto flex w-full items-center justify-center gap-2 rounded-full border border-[#102819] py-3 text-[9px] uppercase tracking-[1.5px] text-[#102819] transition hover:bg-[#102819] hover:text-white disabled:opacity-50"
                        >
                          <ShoppingBag size={13} />

                          {adding === product._id
                            ? "Adding..."
                            : "Add to Bag"}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {wishlist.length > 0 && (
              <div className="border-t border-[#E6E5DD] bg-white px-6 py-5">
                <button
                  onClick={() => {
                    onClose();
                    navigate("/wishlist");
                  }}
                  className="flex w-full items-center justify-center gap-3 rounded-full bg-[#102819] py-5 text-[10px] font-semibold uppercase tracking-[2px] text-white transition hover:bg-[#527342]"
                >
                  View Full Wishlist
                  <ArrowRight size={15} />
                </button>

                <p className="mt-4 flex items-center justify-center gap-2 text-[10px] uppercase tracking-[1px] text-[#718B50]">
                  <Leaf size={13} />
                  Your ritual · Your favourites
                </p>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

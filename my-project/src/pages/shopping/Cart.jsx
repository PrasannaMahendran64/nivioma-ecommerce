
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
    X,
    ShoppingBag,
    Minus,
    Plus,
    Trash2,
    ArrowRight,
    Leaf,
    Truck,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";

import {
    getCart,
    updateCart,
    removeCartItem,
} from "../../services/shoppingApi";
import { BACKEND_URL as API } from "../../utils/constants";

const FREE_SHIPPING = 999;

const getImage = (images) => {
    if (!images) return "/placeholder.png";

    // Array of images
    if (Array.isArray(images)) {
        return getImage(images[0]);
    }

    // Object containing image URL/path
    if (typeof images === "object") {
        return getImage(images.url || images.path || images.filename);
    }

    if (typeof images !== "string") {
        return "/placeholder.png";
    }

    // Already an absolute URL
    if (images.startsWith("http://") || images.startsWith("https://")) {
        return images;
    }

    // Remove leading slashes
    const path = images.replace(/^\/+/, "");

    // Avoid duplicating the uploads directory
    if (path.toLowerCase().startsWith("uploads/")) {
        return `${API}/${path}`;
    }

    return `${API}/uploads/${path}`;
};

export default function CartDrawer({ open, onClose }) {
    const [cart, setCart] = useState([]);
    const [loading, setLoading] = useState(false);
    const [updating, setUpdating] = useState(null);

    const navigate = useNavigate();

    const loadCart = async () => {
        try {
            setLoading(true);

            const res = await getCart();
            const data = res.data;

            setCart(data.cart?.items || data.items || []);
        } catch (error) {
            console.error(error);
            setCart([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (open) loadCart();
    }, [open]);

    useEffect(() => {
        const handleCartUpdate = () => loadCart();

        window.addEventListener("cartUpdated", handleCartUpdate);

        return () =>
            window.removeEventListener("cartUpdated", handleCartUpdate);
    }, []);

    const total = cart.reduce((sum, item) => {
        const product = item.product || item;
        return sum + Number(product.price || item.price || 0) * item.quantity;
    }, 0);

    const remaining = Math.max(FREE_SHIPPING - total, 0);
    const progress = Math.min((total / FREE_SHIPPING) * 100, 100);

    const changeQuantity = async (item, quantity) => {
        if (quantity < 1) return;

        const product = item.product || item;
        const productId = product._id;

        try {
            setUpdating(productId);

            await updateCart(productId, quantity);
            await loadCart();

            window.dispatchEvent(new Event("cartUpdated"));
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Unable to update quantity"
            );
        } finally {
            setUpdating(null);
        }
    };

    const handleRemove = async (item) => {
        const product = item.product || item;

        try {
            await removeCartItem(product._id);
            await loadCart();

            window.dispatchEvent(new Event("cartUpdated"));
            toast.success("Product removed");
        } catch (error) {
            toast.error("Unable to remove product");
        }
    };

    const handleCheckout = () => {
        onClose();
        navigate("/checkout");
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
                        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                        className="fixed right-0 top-0 z-[101] flex h-full w-full max-w-[460px] flex-col bg-[#FAF9F5] shadow-2xl"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between border-b border-[#E6E5DD] px-6 py-5">
                            <div>
                                <p className="text-[10px] uppercase tracking-[3px] text-[#718B50]">
                                    Nivioma
                                </p>

                                <h2 className="mt-1 font-serif text-2xl text-[#102819]">
                                    Your Bag
                                    <span className="ml-2 font-sans text-xs text-gray-400">
                                        ({cart.reduce((s, i) => s + i.quantity, 0)})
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

                        {/* Shipping progress */}
                        <div className="bg-[#EAEDE1] px-6 py-5">
                            {remaining > 0 ? (
                                <p className="text-center text-xs text-[#102819]">
                                    You're{" "}
                                    <span className="font-semibold">
                                        ₹{remaining.toLocaleString("en-IN")}
                                    </span>{" "}
                                    away from free shipping
                                </p>
                            ) : (
                                <p className="text-center text-xs font-medium text-[#102819]">
                                    You've unlocked free shipping!
                                </p>
                            )}

                            <div className="relative mt-4 h-[5px] rounded-full bg-white">
                                <motion.div
                                    className="h-full rounded-full bg-[#718B50]"
                                    initial={{ width: 0 }}
                                    animate={{ width: `${progress}%` }}
                                />

                                <span className="absolute -top-[7px] right-0">
                                    <Truck size={18} className="text-[#527342]" />
                                </span>
                            </div>

                            <div className="mt-2 flex justify-between text-[10px] uppercase tracking-wider text-[#718B50]">
                                <span>Shopping bag</span>
                                <span>₹999 · Free shipping</span>
                            </div>
                        </div>

                        {/* Items */}
                        <div className="flex-1 overflow-y-auto px-6 py-5">
                            {loading ? (
                                <div className="flex h-full items-center justify-center">
                                    <p className="text-sm text-gray-400">Loading your bag...</p>
                                </div>
                            ) : cart.length === 0 ? (
                                <div className="flex h-full flex-col items-center justify-center text-center">
                                    <div className="mb-6 rounded-full bg-[#EAEDE1] p-7">
                                        <ShoppingBag
                                            size={40}
                                            strokeWidth={1}
                                            className="text-[#527342]"
                                        />
                                    </div>

                                    <h3 className="font-serif text-2xl text-[#102819]">
                                        Your bag is waiting
                                    </h3>

                                    <p className="mt-3 max-w-[250px] text-sm leading-6 text-gray-500">
                                        Discover botanical essentials designed to nourish your skin.
                                    </p>

                                    <button
                                        onClick={() => {
                                            onClose();
                                            navigate("/shop");
                                        }}
                                        className="mt-7 flex items-center gap-3 rounded-full bg-[#102819] px-7 py-4 text-[10px] uppercase tracking-[2px] text-white transition hover:bg-[#527342]"
                                    >
                                        Explore Products
                                        <ArrowRight size={15} />
                                    </button>
                                </div>
                            ) : (
                                <div className="space-y-5">
                                    {cart.map((item) => {
                                        const product = item.product || item;
                                        const id = product._id;

                                        return (
                                            <div
                                                key={id}
                                                className="flex gap-4 border-b border-[#E6E5DD] pb-5"
                                            >
                                                <div className="h-[125px] w-[105px] shrink-0 overflow-hidden rounded-xl bg-[#EAEDE1]">
                                                    <img
                                                        src={getImage(product.images || product.image)}
                                                        alt={product.name || "Product"}
                                                        className="h-full w-full object-cover"
                                                        onError={(e) => {
                                                            e.currentTarget.src = "/placeholder.png";
                                                        }}
                                                    />
                                                </div>

                                                <div className="flex flex-1 flex-col">
                                                    <div className="flex justify-between gap-2">
                                                        <div>
                                                            <p className="text-[9px] uppercase tracking-[2px] text-[#718B50]">
                                                                Botanical skincare
                                                            </p>

                                                            <h4 className="mt-1 font-serif text-lg text-[#102819]">
                                                                {product.name}
                                                            </h4>
                                                        </div>

                                                        <button
                                                            onClick={() => handleRemove(item)}
                                                            className="h-fit text-gray-400 transition hover:text-red-500"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>

                                                    <p className="mt-2 text-sm font-medium text-[#102819]">
                                                        ₹{Number(product.price).toLocaleString("en-IN")}
                                                    </p>

                                                    <div className="mt-auto flex items-center justify-between pt-3">
                                                        <div className="flex items-center rounded-full border border-[#DCDDD2]">
                                                            <button
                                                                disabled={updating === id || item.quantity <= 1}
                                                                onClick={() =>
                                                                    changeQuantity(item, item.quantity - 1)
                                                                }
                                                                className="p-2 disabled:opacity-30"
                                                            >
                                                                <Minus size={13} />
                                                            </button>

                                                            <span className="min-w-[25px] text-center text-xs">
                                                                {item.quantity}
                                                            </span>

                                                            <button
                                                                disabled={updating === id}
                                                                onClick={() =>
                                                                    changeQuantity(item, item.quantity + 1)
                                                                }
                                                                className="p-2 disabled:opacity-30"
                                                            >
                                                                <Plus size={13} />
                                                            </button>
                                                        </div>

                                                        <p className="text-sm font-medium text-[#102819]">
                                                            ₹
                                                            {(
                                                                Number(product.price) * item.quantity
                                                            ).toLocaleString("en-IN")}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        {/* Footer */}
                        {cart.length > 0 && (
                            <div className="border-t border-[#E6E5DD] bg-white px-6 py-6">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs uppercase tracking-[2px] text-gray-500">
                                        Subtotal
                                    </span>

                                    <span className="font-serif text-2xl text-[#102819]">
                                        ₹{total.toLocaleString("en-IN")}
                                    </span>
                                </div>

                                <p className="mt-2 text-xs text-gray-400">
                                    Shipping and taxes calculated at checkout.
                                </p>

                                <button
                                    onClick={handleCheckout}
                                    className="mt-5 flex w-full items-center justify-center gap-3 rounded-full bg-[#102819] py-5 text-[10px] font-semibold uppercase tracking-[2px] text-white transition hover:bg-[#527342]"
                                >
                                    Proceed to Checkout
                                    <ArrowRight size={15} />
                                </button>

                                <p className="mt-4 flex items-center justify-center gap-2 text-[10px] uppercase tracking-[1px] text-[#718B50]">
                                    <Leaf size={13} />
                                    Conscious care · Thoughtfully crafted
                                </p>
                            </div>
                        )}
                    </motion.aside>
                </>
            )}
        </AnimatePresence>
    );
}

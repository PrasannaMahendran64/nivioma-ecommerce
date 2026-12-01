import { useState } from "react";
import {
  FiSearch,
  FiPackage,
  FiCheck,
  FiTruck,
  FiMapPin,
  FiClock,
  FiArrowRight,
  FiShoppingBag,
  FiAlertCircle,
} from "react-icons/fi";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";
import { API_URL as API, BACKEND_URL } from "../../utils/constants";

const steps = [
  {
    key: "placed",
    label: "Order placed",
    description: "We've received your order.",
    icon: FiShoppingBag,
  },
  {
    key: "confirmed",
    label: "Order confirmed",
    description: "Your order is being prepared.",
    icon: FiCheck,
  },
  {
    key: "shipped",
    label: "Shipped",
    description: "Your package is on its way.",
    icon: FiPackage,
  },
  {
    key: "out_for_delivery",
    label: "Out for delivery",
    description: "Your package is arriving soon.",
    icon: FiTruck,
  },
  {
    key: "delivered",
    label: "Delivered",
    description: "Your package has arrived.",
    icon: FiCheck,
  },
];

const normalizeStatus = (status) => {
  const value = String(status || "").toLowerCase().replace(/[\s-]+/g, "_");

  if (["pending", "placed", "order_placed"].includes(value)) return "placed";
  if (["confirmed", "processing", "accepted"].includes(value)) return "confirmed";
  if (["shipped", "shipping"].includes(value)) return "shipped";
  if (["out_for_delivery", "outfordelivery"].includes(value))
    return "out_for_delivery";
  if (["delivered", "completed"].includes(value)) return "delivered";

  return "placed";
};

const formatDate = (date) => {
  if (!date) return "Awaiting update";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return date;

  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const formatPrice = (price) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price || 0);

const getImage = (images) => {
  if (!images) return "/placeholder.png";

  if (Array.isArray(images)) return getImage(images[0]);

  if (typeof images === "object") {
    return getImage(images.url || images.path || images.filename);
  }

  if (typeof images !== "string") return "/placeholder.png";

  if (images.startsWith("http")) return images;

  const path = images.replace(/^\/+/, "");

  if (path.toLowerCase().startsWith("uploads/")) {
    return `${BACKEND_URL}/${path}`;
  }

  return `${BACKEND_URL}/uploads/${path}`;
};

const TrackOrder = () => {
  const [orderId, setOrderId] = useState("");
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const trackOrder = async (e) => {
    e.preventDefault();

    if (!orderId.trim()) {
      toast.error("Please enter your order ID");
      return;
    }

    setLoading(true);
    setError("");
    setOrder(null);

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `${API}/orders/${encodeURIComponent(orderId.trim())}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to find this order");
      }

      const orderData =
        data.order || data.data?.order || data.data || data;

      setOrder(orderData);
      toast.success("Order details retrieved");
    } catch (err) {
      console.error("Track order error:", err);
      setError(err.message || "Unable to track your order.");
      toast.error(err.message || "Order not found");
    } finally {
      setLoading(false);
    }
  };

  const currentStatus = normalizeStatus(
    order?.orderStatus || order?.status || order?.deliveryStatus
  );

  const currentIndex = steps.findIndex((step) => step.key === currentStatus);

  const orderItems =
    order?.orderItems || order?.items || order?.products || [];

  const shippingAddress =
    order?.shippingAddress || order?.address || {};

  const customerName =
    shippingAddress.fullName ||
    shippingAddress.name ||
    order?.user?.name ||
    order?.userName ||
    "Customer";

  const total =
    order?.totalPrice ??
    order?.totalAmount ??
    order?.grandTotal ??
    order?.total ??
    0;

  return (
    <main className="min-h-screen bg-[#F8F7EF] text-[#102819]">

      {/* HERO */}
      <section className="relative overflow-hidden bg-[#E7EBDD] px-6 py-24 md:px-12 md:py-32">
        <div className="absolute -right-20 -top-20 h-96 w-96 rounded-full border border-[#102819]/10" />
        <div className="absolute -right-10 -top-10 h-72 w-72 rounded-full border border-[#102819]/10" />

        <div className="relative mx-auto max-w-7xl">
          <div className="flex items-center gap-3 text-[#718B50]">
            <FiPackage size={16} />
            <span className="text-[10px] uppercase tracking-[0.35em]">
              Nivioma order care
            </span>
          </div>

          <h1 className="mt-8 max-w-3xl font-serif text-5xl leading-tight md:text-7xl">
            Your order, <span className="italic">closer</span> to you.
          </h1>

          <p className="mt-6 max-w-xl text-sm leading-8 text-[#53634D] md:text-base">
            Every little ritual starts somewhere. Follow your order's journey
            from our hands to your doorstep.
          </p>

          <div className="mt-12 max-w-2xl">
            <form
              onSubmit={trackOrder}
              className="flex flex-col gap-3 sm:flex-row"
            >
              <div className="flex flex-1 items-center gap-4 border border-[#C9D2BE] bg-[#F8F7EF] px-5 py-4">
                <FiSearch className="shrink-0 text-[#718B50]" />

                <input
                  type="text"
                  value={orderId}
                  onChange={(e) => setOrderId(e.target.value)}
                  placeholder="Enter your order ID"
                  className="w-full bg-transparent text-sm outline-none placeholder:text-[#9AA391]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex items-center justify-center gap-3 bg-[#102819] px-8 py-4 text-xs uppercase tracking-[0.2em] text-white transition hover:bg-[#718B50] disabled:opacity-50"
              >
                {loading ? "Tracking..." : "Track order"}
                <FiArrowRight />
              </button>
            </form>

            <p className="mt-4 text-xs text-[#718B50]">
              Your order ID can be found in your order confirmation.
            </p>
          </div>
        </div>
      </section>

      {/* ERROR */}
      {error && (
        <section className="px-6 pt-10 md:px-12">
          <div className="mx-auto flex max-w-7xl items-start gap-4 border border-red-200 bg-red-50 p-5 text-red-700">
            <FiAlertCircle className="mt-1 shrink-0" />

            <div>
              <p className="text-sm font-medium">We couldn't find your order.</p>
              <p className="mt-2 text-sm">{error}</p>
            </div>
          </div>
        </section>
      )}

      {/* ORDER DETAILS */}
      {order && (
        <section className="px-6 py-16 md:px-12 md:py-24">
          <div className="mx-auto max-w-7xl">

            {/* HEADER */}
            <div className="flex flex-col justify-between gap-8 border-b border-[#DCE1D5] pb-10 md:flex-row md:items-end">
              <div>
                <p className="text-[10px] uppercase tracking-[0.3em] text-[#718B50]">
                  Order overview
                </p>

                <h2 className="mt-4 break-all font-serif text-3xl md:text-5xl">
                  #{order._id || order.id || order.orderId}
                </h2>

                <p className="mt-4 text-sm text-[#687565]">
                  Ordered on {formatDate(order.createdAt || order.orderDate)}
                </p>
              </div>

              <div className="border border-[#DCE1D5] px-6 py-4">
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#718B50]">
                  Current status
                </p>

                <p className="mt-3 font-serif text-2xl">
                  {steps[currentIndex]?.label || "Order placed"}
                </p>
              </div>
            </div>

            {/* TIMELINE */}
            <div className="mt-16 grid gap-14 lg:grid-cols-[1.1fr_0.9fr]">

              <div>
                <p className="text-[10px] uppercase tracking-[0.3em] text-[#718B50]">
                  The journey
                </p>

                <h3 className="mt-5 font-serif text-4xl">
                  From us to you.
                </h3>

                <div className="relative mt-12">
                  <div className="absolute left-[22px] top-6 bottom-6 w-px bg-[#DCE1D5]" />

                  {steps.map((step, index) => {
                    const Icon = step.icon;
                    const completed = index <= currentIndex;
                    const active = index === currentIndex;

                    return (
                      <div
                        key={step.key}
                        className="relative mb-10 flex gap-6 last:mb-0"
                      >
                        <div
                          className={`relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border transition ${
                            completed
                              ? "border-[#102819] bg-[#102819] text-[#F8F7EF]"
                              : "border-[#DCE1D5] bg-[#F8F7EF] text-[#9AA391]"
                          }`}
                        >
                          <Icon size={18} />
                        </div>

                        <div className="flex-1 pt-2">
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <h4
                              className={`text-sm ${
                                completed
                                  ? "font-medium text-[#102819]"
                                  : "text-[#8C9584]"
                              }`}
                            >
                              {step.label}
                            </h4>

                            {active && (
                              <span className="text-[9px] uppercase tracking-[0.2em] text-[#718B50]">
                                Current status
                              </span>
                            )}
                          </div>

                          <p className="mt-2 text-xs leading-6 text-[#687565]">
                            {step.description}
                          </p>

                          {active && (
                            <div className="mt-4 inline-flex items-center gap-2 bg-[#EAEDE1] px-4 py-2">
                              <FiClock
                                size={13}
                                className="text-[#718B50]"
                              />
                              <span className="text-xs text-[#718B50]">
                                Updated status
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* DELIVERY INFO */}
              <div>
                <div className="bg-[#EAEDE1] p-8 md:p-10">
                  <div className="flex items-center gap-3">
                    <FiMapPin className="text-[#718B50]" />
                    <p className="text-[10px] uppercase tracking-[0.3em] text-[#718B50]">
                      Delivery details
                    </p>
                  </div>

                  <h3 className="mt-8 font-serif text-3xl">
                    Shipping to
                  </h3>

                  <p className="mt-4 text-sm font-medium">{customerName}</p>

                  <div className="mt-4 space-y-1 text-sm leading-7 text-[#687565]">
                    {typeof shippingAddress === "string" ? (
                      <p>{shippingAddress}</p>
                    ) : (
                      <>
                        {shippingAddress.address && (
                          <p>{shippingAddress.address}</p>
                        )}

                        {shippingAddress.street && (
                          <p>{shippingAddress.street}</p>
                        )}

                        {shippingAddress.city && (
                          <p>
                            {shippingAddress.city}
                            {shippingAddress.state
                              ? `, ${shippingAddress.state}`
                              : ""}
                          </p>
                        )}

                        {shippingAddress.postalCode && (
                          <p>{shippingAddress.postalCode}</p>
                        )}

                        {shippingAddress.pincode && (
                          <p>{shippingAddress.pincode}</p>
                        )}

                        {shippingAddress.country && (
                          <p>{shippingAddress.country}</p>
                        )}
                      </>
                    )}
                  </div>

                  {order?.estimatedDelivery && (
                    <div className="mt-10 border-t border-[#D1DAC8] pt-6">
                      <p className="text-[10px] uppercase tracking-[0.2em] text-[#718B50]">
                        Estimated delivery
                      </p>

                      <p className="mt-3 font-serif text-2xl">
                        {formatDate(order.estimatedDelivery)}
                      </p>
                    </div>
                  )}
                </div>

                {/* SUMMARY */}
                <div className="mt-8 border border-[#DCE1D5] p-8 md:p-10">
                  <p className="text-[10px] uppercase tracking-[0.3em] text-[#718B50]">
                    Order summary
                  </p>

                  <div className="mt-8 space-y-6">
                    {orderItems.map((item, index) => {
                      const product =
                        item.product || item.productId || item;

                      const name =
                        product.name || item.name || "Product";

                      const image =
                        product.images ||
                        product.image ||
                        item.images ||
                        item.image;

                      const price =
                        item.price || product.price || 0;

                      const quantity =
                        item.quantity || item.qty || 1;

                      return (
                        <div
                          key={item._id || product._id || index}
                          className="flex gap-4"
                        >
                          <div className="h-24 w-20 shrink-0 overflow-hidden bg-[#EAEDE1]">
                            <img
                              src={getImage(image)}
                              alt={name}
                              className="h-full w-full object-cover"
                              onError={(e) => {
                                e.currentTarget.src = "/placeholder.png";
                              }}
                            />
                          </div>

                          <div className="flex flex-1 flex-col justify-between">
                            <div>
                              <h4 className="text-sm font-medium">{name}</h4>

                              <p className="mt-2 text-xs text-[#687565]">
                                Quantity: {quantity}
                              </p>
                            </div>

                            <p className="text-sm text-[#718B50]">
                              {formatPrice(price * quantity)}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-8 border-t border-[#DCE1D5] pt-6">
                    <div className="flex justify-between text-sm text-[#687565]">
                      <span>Subtotal</span>
                      <span>
                        {formatPrice(
                          order?.itemsPrice ??
                            order?.subtotal ??
                            total
                        )}
                      </span>
                    </div>

                    {order?.shippingPrice != null && (
                      <div className="mt-4 flex justify-between text-sm text-[#687565]">
                        <span>Shipping</span>
                        <span>{formatPrice(order.shippingPrice)}</span>
                      </div>
                    )}

                    <div className="mt-6 flex justify-between border-t border-[#DCE1D5] pt-6">
                      <span className="font-medium">Total</span>
                      <span className="font-serif text-2xl">
                        {formatPrice(total)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* EMPTY STATE */}
      {!order && !loading && !error && (
        <section className="px-6 py-20 md:px-12">
          <div className="mx-auto max-w-7xl">
            <div className="grid items-center gap-12 md:grid-cols-2">
              <div>
                <p className="text-[10px] uppercase tracking-[0.3em] text-[#718B50]">
                  Your journey begins here
                </p>

                <h2 className="mt-6 font-serif text-4xl leading-tight md:text-6xl">
                  A little care is on its way.
                </h2>

                <p className="mt-6 max-w-md text-sm leading-8 text-[#687565]">
                  Enter your order number above to discover where your Nivioma
                  package is and follow its journey to your doorstep.
                </p>
              </div>

              <div className="relative flex min-h-[350px] items-center justify-center bg-[#EAEDE1]">
                <div className="absolute h-64 w-64 rounded-full border border-[#718B50]/20" />
                <div className="absolute h-48 w-48 rounded-full border border-[#718B50]/20" />

                <div className="relative text-center">
                  <FiPackage
                    size={48}
                    className="mx-auto text-[#718B50]"
                  />

                  <p className="mt-8 font-serif text-3xl">
                    Made with nature.
                  </p>

                  <p className="mt-3 text-[10px] uppercase tracking-[0.3em] text-[#718B50]">
                    Delivered with care
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* BOTTOM CTA */}
      <section className="border-t border-[#DCE1D5] px-6 py-16 md:px-12">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 md:flex-row md:items-center">
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#718B50]">
              Need a little help?
            </p>

            <h2 className="mt-4 font-serif text-3xl">
              We're here for you.
            </h2>
          </div>

          <Link
            to="/shop"
            className="inline-flex w-fit items-center gap-4 border-b border-[#102819] pb-3 text-xs uppercase tracking-[0.2em]"
          >
            Continue shopping
            <FiArrowRight />
          </Link>
        </div>
      </section>
    </main>
  );
};

export default TrackOrder;
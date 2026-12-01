
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  FiArrowLeft,
  FiArrowRight,
  FiMapPin,
  FiShield,
  FiShoppingBag,
  FiCreditCard,
  FiTruck,
} from "react-icons/fi";

import { Leaf } from "lucide-react";
import toast from "react-hot-toast";

import {
  getCart,
  createCheckout,
  verifyPayment,
} from "../../services/shoppingApi";

import ShoppingLoader from "../../Components/common/ShoppingLoader";
import { BACKEND_URL as API_IMAGE } from "../../utils/constants";

const getImage = (product) => {
  const image =
    product?.images?.[0]?.url ||
    product?.images?.[0] ||
    product?.image ||
    "";

  if (!image || typeof image !== "string") {
    return "/placeholder.png";
  }

  if (image.startsWith("http")) return image;

  return `${API_IMAGE}${image.startsWith("/") ? "" : "/"}${image}`;
};

const Checkout = () => {
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  const [paymentMethod, setPaymentMethod] = useState("razorpay");

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    postalCode: "",
    country: "India",
  });

  // =========================
  // FETCH CART
  // =========================

  useEffect(() => {
    const fetchCart = async () => {
      try {
        const res = await getCart();

        const cartItems =
          res.data?.cart?.items ||
          res.data?.items ||
          [];

        if (!cartItems.length) {
          navigate("/cart", { replace: true });
          return;
        }

        setItems(cartItems);
      } catch (error) {
        toast.error(
          error.response?.data?.message ||
            "Unable to load cart"
        );

        navigate("/cart", { replace: true });
      } finally {
        setLoading(false);
      }
    };

    fetchCart();
  }, [navigate]);

  // =========================
  // CALCULATE TOTAL
  // =========================

  const subtotal = items.reduce(
    (sum, item) =>
      sum +
      Number(item.product?.price || 0) *
        Number(item.quantity || 0),
    0
  );

  const shipping = 0;
  const total = subtotal + shipping;

  // =========================
  // INPUT CHANGE
  // =========================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // =========================
  // LOAD RAZORPAY
  // =========================

  const loadRazorpay = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }

      const existingScript = document.querySelector(
        'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
      );

      if (existingScript) {
        existingScript.addEventListener("load", () =>
          resolve(true)
        );

        existingScript.addEventListener("error", () =>
          resolve(false)
        );

        return;
      }

      const script = document.createElement("script");

      script.src =
        "https://checkout.razorpay.com/v1/checkout.js";

      script.async = true;

      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);

      document.body.appendChild(script);
    });
  };

  // =========================
  // VALIDATE ADDRESS
  // =========================

  const validateForm = () => {
    if (!/^\d{10}$/.test(form.phone)) {
      toast.error("Enter a valid 10-digit mobile number");
      return false;
    }

    if (!/^\d{6}$/.test(form.postalCode)) {
      toast.error("Enter a valid 6-digit postal code");
      return false;
    }

    if (
      !form.fullName.trim() ||
      !form.address.trim() ||
      !form.city.trim() ||
      !form.state.trim() ||
      !form.country.trim()
    ) {
      toast.error("Please complete your delivery details");
      return false;
    }

    return true;
  };

  // =========================
  // COD CHECKOUT
  // =========================

  const handleCOD = async () => {
    try {
      /*
       * Backend contract:
       * POST /api/orders/checkout
       * {
       *   shippingAddress: form,
       *   paymentMethod: "cod"
       * }
       *
       * The backend should create the COD order,
       * clear the cart and return orderId.
       */

      const response = await createCheckout({
        shippingAddress: form,
        paymentMethod: "cod",
      });

      const data = response.data;

      if (!data?.orderId) {
        throw new Error("Order ID was not returned by server");
      }

      toast.success("Your order has been placed!");

      window.dispatchEvent(new Event("cartUpdated"));

      navigate(`/order-success/${data.orderId}`, {
        replace: true,
      });
    } catch (error) {
      console.error("COD checkout error:", error);

      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Unable to place COD order"
      );
    }
  };

  // =========================
  // RAZORPAY CHECKOUT
  // =========================

  const handleRazorpay = async () => {
    const loaded = await loadRazorpay();

    if (!loaded) {
      throw new Error("Unable to load Razorpay");
    }

    /*
     * Backend contract:
     * POST /api/orders/checkout
     * {
     *   shippingAddress: form,
     *   paymentMethod: "razorpay"
     * }
     *
     * Expected response:
     * {
     *   key,
     *   amount,
     *   currency,
     *   razorpayOrderId,
     *   orderId
     * }
     */

    const checkoutResponse = await createCheckout({
      shippingAddress: form,
      paymentMethod: "razorpay",
    });

    const data = checkoutResponse.data;

    if (
      !data?.key ||
      !data?.razorpayOrderId ||
      !data?.orderId
    ) {
      throw new Error(
        "Invalid Razorpay checkout response"
      );
    }

    const options = {
      key: data.key,
      amount: data.amount,
      currency: data.currency,

      name: "Nivioma",
      description: "Natural skincare essentials",

      order_id: data.razorpayOrderId,

      prefill: {
        name: form.fullName,
        contact: form.phone,
      },

      theme: {
        color: "#102819",
      },

      modal: {
        ondismiss: () => {
          setProcessing(false);
        },
      },

      handler: async (paymentResponse) => {
        try {
          const verificationResponse = await verifyPayment({
            razorpay_order_id:
              paymentResponse.razorpay_order_id,

            razorpay_payment_id:
              paymentResponse.razorpay_payment_id,

            razorpay_signature:
              paymentResponse.razorpay_signature,
          });

          if (verificationResponse.data?.success) {
            toast.success("Payment successful!");

            window.dispatchEvent(
              new Event("cartUpdated")
            );

            navigate(`/order-success/${data.orderId}`, {
              replace: true,
            });
          } else {
            toast.error("Payment verification failed");
            setProcessing(false);
          }
        } catch (error) {
          console.error(
            "Payment verification error:",
            error
          );

          toast.error(
            error.response?.data?.message ||
              "Payment verification failed"
          );

          setProcessing(false);
        }
      },
    };

    const razorpayInstance =
      new window.Razorpay(options);

    razorpayInstance.on(
      "payment.failed",
      (response) => {
        toast.error(
          response.error?.description ||
            "Payment failed"
        );

        setProcessing(false);
      }
    );

    razorpayInstance.open();
  };

  // =========================
  // PLACE ORDER
  // =========================

  const handlePayment = async (e) => {
    e.preventDefault();

    if (processing) return;

    if (!validateForm()) return;

    try {
      setProcessing(true);

      if (paymentMethod === "cod") {
        await handleCOD();
      } else {
        await handleRazorpay();
      }
    } catch (error) {
      console.error("Checkout error:", error);

      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Unable to complete checkout"
      );

      setProcessing(false);
    }
  };

  // =========================
  // LOADING
  // =========================

  if (loading) {
    return <ShoppingLoader />;
  }

  // =========================
  // UI
  // =========================

  return (
    <section className="min-h-screen bg-[#F8F7EF] pb-20 pt-32">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">

        {/* HEADER */}

        <div className="mb-10">
          <Link
            to="/cart"
            className="mb-6 inline-flex items-center gap-2 text-xs text-[#718B50] transition hover:text-[#102819]"
          >
            <FiArrowLeft />
            Back to bag
          </Link>

          <p className="mb-4 text-[10px] uppercase tracking-[0.3em] text-[#718B50]">
            Your botanical ritual
          </p>

          <h1 className="font-serif text-5xl text-[#102819] md:text-7xl">
            Checkout
            <span className="text-[#718B50]">.</span>
          </h1>
        </div>

        {/* GRID */}

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_420px]">

          {/* LEFT */}

          <div>
            <div className="rounded-[28px] bg-white p-6 sm:p-10">

              {/* SHIPPING HEADER */}

              <div className="mb-8 flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#EAEDE1] text-[#718B50]">
                  <FiMapPin size={22} />
                </div>

                <div>
                  <p className="text-[10px] uppercase tracking-[0.25em] text-[#718B50]">
                    Delivery details
                  </p>

                  <h2 className="mt-2 font-serif text-3xl text-[#102819]">
                    Where should we deliver?
                  </h2>

                  <p className="mt-2 text-sm text-gray-500">
                    Enter your delivery information below.
                  </p>
                </div>
              </div>

              {/* FORM */}

              <form
                onSubmit={handlePayment}
                className="space-y-6"
              >

                {/* NAME */}

                <div>
                  <label
                    htmlFor="fullName"
                    className="mb-2 block text-xs font-medium text-[#102819]"
                  >
                    Full name *
                  </label>

                  <input
                    id="fullName"
                    name="fullName"
                    value={form.fullName}
                    onChange={handleChange}
                    required
                    autoComplete="name"
                    placeholder="Enter your full name"
                    className="w-full rounded-xl border border-[#102819]/10 bg-[#F8F7EF] px-5 py-4 text-sm outline-none transition focus:border-[#718B50]"
                  />
                </div>

                {/* PHONE */}

                <div>
                  <label
                    htmlFor="phone"
                    className="mb-2 block text-xs font-medium text-[#102819]"
                  >
                    Mobile number *
                  </label>

                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    value={form.phone}
                    onChange={(e) => {
                      const value = e.target.value
                        .replace(/\D/g, "")
                        .slice(0, 10);

                      setForm((prev) => ({
                        ...prev,
                        phone: value,
                      }));
                    }}
                    required
                    maxLength={10}
                    inputMode="numeric"
                    autoComplete="tel"
                    placeholder="10-digit mobile number"
                    className="w-full rounded-xl border border-[#102819]/10 bg-[#F8F7EF] px-5 py-4 text-sm outline-none transition focus:border-[#718B50]"
                  />
                </div>

                {/* ADDRESS */}

                <div>
                  <label
                    htmlFor="address"
                    className="mb-2 block text-xs font-medium text-[#102819]"
                  >
                    Full address *
                  </label>

                  <textarea
                    id="address"
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    required
                    rows={4}
                    autoComplete="street-address"
                    placeholder="House number, street, landmark, area..."
                    className="w-full resize-none rounded-xl border border-[#102819]/10 bg-[#F8F7EF] px-5 py-4 text-sm outline-none transition focus:border-[#718B50]"
                  />
                </div>

                {/* CITY / STATE */}

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="city"
                      className="mb-2 block text-xs font-medium text-[#102819]"
                    >
                      City *
                    </label>

                    <input
                      id="city"
                      name="city"
                      value={form.city}
                      onChange={handleChange}
                      required
                      autoComplete="address-level2"
                      placeholder="City"
                      className="w-full rounded-xl border border-[#102819]/10 bg-[#F8F7EF] px-5 py-4 text-sm outline-none transition focus:border-[#718B50]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="state"
                      className="mb-2 block text-xs font-medium text-[#102819]"
                    >
                      State *
                    </label>

                    <input
                      id="state"
                      name="state"
                      value={form.state}
                      onChange={handleChange}
                      required
                      autoComplete="address-level1"
                      placeholder="State"
                      className="w-full rounded-xl border border-[#102819]/10 bg-[#F8F7EF] px-5 py-4 text-sm outline-none transition focus:border-[#718B50]"
                    />
                  </div>
                </div>

                {/* POSTAL / COUNTRY */}

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="postalCode"
                      className="mb-2 block text-xs font-medium text-[#102819]"
                    >
                      Postal code *
                    </label>

                    <input
                      id="postalCode"
                      name="postalCode"
                      value={form.postalCode}
                      onChange={(e) => {
                        const value = e.target.value
                          .replace(/\D/g, "")
                          .slice(0, 6);

                        setForm((prev) => ({
                          ...prev,
                          postalCode: value,
                        }));
                      }}
                      required
                      maxLength={6}
                      inputMode="numeric"
                      autoComplete="postal-code"
                      placeholder="6-digit postal code"
                      className="w-full rounded-xl border border-[#102819]/10 bg-[#F8F7EF] px-5 py-4 text-sm outline-none transition focus:border-[#718B50]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="country"
                      className="mb-2 block text-xs font-medium text-[#102819]"
                    >
                      Country *
                    </label>

                    <input
                      id="country"
                      name="country"
                      value={form.country}
                      onChange={handleChange}
                      required
                      autoComplete="country-name"
                      className="w-full rounded-xl border border-[#102819]/10 bg-[#F8F7EF] px-5 py-4 text-sm outline-none transition focus:border-[#718B50]"
                    />
                  </div>
                </div>

                {/* PAYMENT METHOD */}

                <div className="pt-4">
                  <div className="mb-5">
                    <p className="text-[10px] uppercase tracking-[0.25em] text-[#718B50]">
                      Payment
                    </p>

                    <h3 className="mt-2 font-serif text-3xl text-[#102819]">
                      Choose how to pay
                    </h3>

                    <p className="mt-2 text-sm text-gray-500">
                      Select your preferred payment method.
                    </p>
                  </div>

                  <div className="space-y-4">

                    {/* RAZORPAY */}

                    <button
                      type="button"
                      onClick={() =>
                        setPaymentMethod("razorpay")
                      }
                      className={`flex w-full items-start gap-4 rounded-2xl border p-5 text-left transition-all ${
                        paymentMethod === "razorpay"
                          ? "border-[#718B50] bg-[#EAEDE1]/70 ring-1 ring-[#718B50]"
                          : "border-[#102819]/10 bg-white hover:border-[#718B50]/50"
                      }`}
                    >
                      <span
                        className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                          paymentMethod === "razorpay"
                            ? "border-[#718B50]"
                            : "border-gray-300"
                        }`}
                      >
                        {paymentMethod === "razorpay" && (
                          <span className="h-2.5 w-2.5 rounded-full bg-[#718B50]" />
                        )}
                      </span>

                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#EAEDE1] text-[#718B50]">
                        <FiCreditCard size={22} />
                      </span>

                      <span className="flex-1">
                        <span className="block text-sm font-semibold text-[#102819]">
                          Online Payment
                        </span>

                        <span className="mt-1 block text-xs leading-5 text-gray-500">
                          UPI, debit card, credit card and
                          other online payment methods.
                        </span>

                        <span className="mt-3 inline-flex rounded-full bg-[#102819] px-3 py-1 text-[9px] uppercase tracking-wider text-white">
                          Secure · Razorpay
                        </span>
                      </span>
                    </button>

                    {/* COD */}

                    <button
                      type="button"
                      onClick={() => setPaymentMethod("cod")}
                      className={`flex w-full items-start gap-4 rounded-2xl border p-5 text-left transition-all ${
                        paymentMethod === "cod"
                          ? "border-[#718B50] bg-[#EAEDE1]/70 ring-1 ring-[#718B50]"
                          : "border-[#102819]/10 bg-white hover:border-[#718B50]/50"
                      }`}
                    >
                      <span
                        className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                          paymentMethod === "cod"
                            ? "border-[#718B50]"
                            : "border-gray-300"
                        }`}
                      >
                        {paymentMethod === "cod" && (
                          <span className="h-2.5 w-2.5 rounded-full bg-[#718B50]" />
                        )}
                      </span>

                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#EAEDE1] text-[#718B50]">
                        <FiTruck size={22} />
                      </span>

                      <span className="flex-1">
                        <span className="block text-sm font-semibold text-[#102819]">
                          Cash on Delivery
                        </span>

                        <span className="mt-1 block text-xs leading-5 text-gray-500">
                          Pay in cash when your order
                          arrives at your doorstep.
                        </span>

                        <span className="mt-3 inline-flex rounded-full bg-[#718B50] px-3 py-1 text-[9px] uppercase tracking-wider text-white">
                          Pay on delivery
                        </span>
                      </span>
                    </button>

                  </div>
                </div>

                {/* SECURITY */}

                <div className="rounded-2xl border border-[#718B50]/20 bg-[#EAEDE1]/50 p-5">
                  <div className="flex items-center gap-3">
                    <FiShield className="text-[#718B50]" />

                    <div>
                      <p className="text-sm font-semibold text-[#102819]">
                        {paymentMethod === "cod"
                          ? "Cash on Delivery"
                          : "Secure online payment"}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {paymentMethod === "cod"
                          ? "Pay when your Nivioma order arrives."
                          : "Your payment is securely processed through Razorpay."}
                      </p>
                    </div>
                  </div>
                </div>

                {/* SUBMIT */}

                <button
                  type="submit"
                  disabled={processing || !items.length}
                  className="flex w-full items-center justify-center gap-3 rounded-full bg-[#102819] px-6 py-5 text-sm font-semibold text-white transition hover:bg-[#718B50] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {processing ? (
                    "Processing..."
                  ) : (
                    <>
                      {paymentMethod === "cod"
                        ? "Place Order — Cash on Delivery"
                        : `Pay ₹${total.toLocaleString("en-IN")}`}

                      <FiArrowRight />
                    </>
                  )}
                </button>

                <p className="text-center text-[11px] text-gray-400">
                  {paymentMethod === "cod"
                    ? "You will pay when your order is delivered."
                    : "Your payment is securely processed through Razorpay."}
                </p>

              </form>
            </div>
          </div>

          {/* ORDER SUMMARY */}

          <aside className="h-fit lg:sticky lg:top-28">
            <div className="rounded-[28px] bg-[#102819] p-7 text-white">

              {/* TITLE */}

              <div className="mb-8 flex items-center gap-3">
                <FiShoppingBag
                  className="text-[#D5E4B8]"
                  size={22}
                />

                <h2 className="font-serif text-3xl">
                  Your order
                </h2>
              </div>

              {/* PRODUCTS */}

              <div className="max-h-[400px] space-y-5 overflow-y-auto pr-2">
                {items.map((item) => {
                  const product = item.product;

                  if (!product) return null;

                  return (
                    <div
                      key={product._id}
                      className="flex gap-4"
                    >
                      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-white/10">
                        <img
                          src={getImage(product)}
                          alt={product.name}
                          className="h-full w-full object-cover"
                        />

                        <span className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-[#D5E4B8] text-xs font-bold text-[#102819]">
                          {item.quantity}
                        </span>
                      </div>

                      <div className="flex-1">
                        <h3 className="font-serif text-lg leading-snug">
                          {product.name}
                        </h3>

                        <p className="mt-2 text-xs text-white/50">
                          ₹
                          {Number(
                            product.price || 0
                          ).toLocaleString("en-IN")}{" "}
                          × {item.quantity}
                        </p>
                      </div>

                      <p className="text-sm font-medium">
                        ₹
                        {(
                          Number(product.price || 0) *
                          item.quantity
                        ).toLocaleString("en-IN")}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* TOTALS */}

              <div className="mt-8 space-y-4 border-t border-white/10 pt-6">
                <div className="flex justify-between text-sm text-white/60">
                  <span>Subtotal</span>

                  <span>
                    ₹{subtotal.toLocaleString("en-IN")}
                  </span>
                </div>

                <div className="flex justify-between text-sm text-white/60">
                  <span>Shipping</span>
                  <span>Free</span>
                </div>

                <div className="flex justify-between text-sm text-white/60">
                  <span>Payment method</span>

                  <span className="text-[#D5E4B8]">
                    {paymentMethod === "cod"
                      ? "Cash on Delivery"
                      : "Online Payment"}
                  </span>
                </div>
              </div>

              {/* GRAND TOTAL */}

              <div className="mt-6 flex items-center justify-between">
                <span className="text-white/60">
                  Total
                </span>

                <span className="font-serif text-3xl">
                  ₹{total.toLocaleString("en-IN")}
                </span>
              </div>

              {/* BOTANICAL MESSAGE */}

              <div className="mt-6 rounded-2xl bg-white/5 p-4">
                <div className="flex items-center gap-3">
                  <Leaf
                    size={18}
                    className="shrink-0 text-[#D5E4B8]"
                  />

                  <p className="text-xs leading-5 text-white/60">
                    Thoughtfully made skincare,
                    delivered to your doorstep.
                  </p>
                </div>
              </div>

            </div>
          </aside>

        </div>
      </div>
    </section>
  );
};

export default Checkout;

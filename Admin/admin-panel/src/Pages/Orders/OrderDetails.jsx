
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  ArrowLeft,
  Package,
  User,
  MapPin,
  CreditCard,
  Calendar,
  RefreshCw,
  Phone,
  Mail,
  ShoppingBag,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

import {
  getOrderById,
  updateOrderStatus,
} from "../../Services/orderApi";
import toast from "react-hot-toast";
const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

const OrderDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");

 const fetchOrder = async () => {
  try {
    setLoading(true);
    setError("");

    const response = await getOrderById(id);
    setOrder(response.order);
  } catch (err) {
    console.error("Fetch order details error:", err);

    const message =
      err.response?.data?.message ||
      "Unable to load order details";

    setError(message);
    toast.error(message);
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const handleStatusUpdate = async (status) => {
  const toastId = toast.loading("Updating order status...");

  try {
    setUpdating(true);

    const response = await updateOrderStatus(id, status);

    setOrder((prev) => ({
      ...prev,
      ...response.order,
    }));

    toast.success(
      `Order status updated to ${status}!`,
      { id: toastId }
    );
  } catch (err) {
    console.error("Update status error:", err);

    const message =
      err.response?.data?.message ||
      "Unable to update order status";

    toast.error(message, { id: toastId });
  } finally {
    setUpdating(false);
  }
};

  const formatPrice = (price) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(price || 0);

  const formatDate = (date) =>
    date
      ? new Date(date).toLocaleString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })
      : "N/A";

  const getStatusStyle = (status) => {
    const styles = {
      pending: "bg-amber-50 text-amber-700",
      confirmed: "bg-blue-50 text-blue-700",
      processing: "bg-indigo-50 text-indigo-700",
      shipped: "bg-purple-50 text-purple-700",
      delivered: "bg-green-50 text-green-700",
      cancelled: "bg-red-50 text-red-700",
    };

    return styles[status] || "bg-gray-100 text-gray-600";
  };

  const getPaymentStyle = (status) => {
    const styles = {
      pending: "bg-amber-50 text-amber-700",
      paid: "bg-green-50 text-green-700",
      failed: "bg-red-50 text-red-700",
    };

    return styles[status] || "bg-gray-100 text-gray-600";
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <RefreshCw
          size={28}
          className="animate-spin text-[#24583b]"
        />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="bg-white rounded-2xl p-10 text-center">
        <AlertCircle
          size={40}
          className="mx-auto text-red-500 mb-3"
        />

        <p className="text-gray-700 font-medium">
          {error || "Order not found"}
        </p>

        <button
          onClick={() => navigate("/admin/orders")}
          className="mt-5 px-5 py-2.5 rounded-xl bg-[#173b29] text-white"
        >
          Back to Orders
        </button>
      </div>
    );
  }

  const customer = order.user || {};
  const address = order.shippingAddress || {};

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">

        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/admin/orders")}
            className="w-10 h-10 flex items-center justify-center rounded-xl border border-gray-200 hover:bg-gray-50"
          >
            <ArrowLeft size={19} />
          </button>

          <div>
            <h1 className="text-2xl font-bold text-[#173b29]">
              Order Details
            </h1>

            <p className="text-sm text-gray-500 mt-1">
              #{order._id.slice(-8).toUpperCase()}
            </p>
          </div>
        </div>

        <button
          onClick={fetchOrder}
          disabled={loading}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#173b29] text-white hover:bg-[#24583b]"
        >
          <RefreshCw size={17} />
          Refresh
        </button>

      </div>

      {/* ORDER SUMMARY */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

        <SummaryCard
          icon={<ShoppingBag size={21} />}
          label="Order Total"
          value={formatPrice(order.totalPrice)}
        />

        <SummaryCard
          icon={<Calendar size={21} />}
          label="Order Date"
          value={formatDate(order.createdAt)}
        />

        <SummaryCard
          icon={<Package size={21} />}
          label="Total Items"
          value={order.orderItems?.reduce(
            (total, item) => total + item.quantity,
            0
          ) || 0}
        />

      </div>

      {/* MAIN CONTENT */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* LEFT COLUMN */}
        <div className="xl:col-span-2 space-y-6">

          {/* PRODUCTS */}
          <section className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">

            <div className="flex items-center gap-2 p-5 border-b border-gray-100">
              <Package size={20} className="text-[#24583b]" />

              <h2 className="font-semibold text-[#173b29]">
                Ordered Products
              </h2>
            </div>

            <div className="divide-y divide-gray-100">

              {order.orderItems?.map((item, index) => (
                <div
                  key={item.product?._id || index}
                  className="flex flex-col sm:flex-row sm:items-center gap-4 p-5"
                >

                  <img
  src={
    item.image
      ? `http://localhost:4000${item.image}`
      : item.product?.images?.[0]
        ? `http://localhost:4000${item.product.images[0]}`
        : "/placeholder.png"
  }
  alt={item.name}
  className="w-20 h-20 rounded-xl object-cover bg-gray-50 border border-gray-100"
  onError={(e) => {
    e.currentTarget.onerror = null;
    e.currentTarget.src = "/placeholder.png";
  }}
/>

                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-800">
                      {item.name}
                    </h3>

                    <p className="text-sm text-gray-500 mt-1">
                      Quantity: {item.quantity}
                    </p>

                    <p className="text-sm text-gray-500">
                      Price: {formatPrice(item.price)}
                    </p>
                  </div>

                  <div className="sm:text-right">
                    <p className="text-xs text-gray-400">
                      Item Total
                    </p>

                    <p className="font-bold text-[#173b29] mt-1">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                  </div>

                </div>
              ))}

            </div>
          </section>

          {/* CUSTOMER DETAILS */}
          <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">

            <div className="flex items-center gap-2 mb-5">
              <User size={20} className="text-[#24583b]" />

              <h2 className="font-semibold text-[#173b29]">
                Customer Information
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

              <InfoItem
                label="Customer Name"
                value={address.fullName || customer.userName || "N/A"}
              />

              <InfoItem
                label="Email Address"
                value={customer.email || "N/A"}
                icon={<Mail size={15} />}
              />

              <InfoItem
                label="Phone Number"
                value={address.phone || customer.mobilenumber || "N/A"}
                icon={<Phone size={15} />}
              />

              <InfoItem
                label="Customer ID"
                value={customer._id || "N/A"}
              />

            </div>
          </section>

          {/* SHIPPING ADDRESS */}
          <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">

            <div className="flex items-center gap-2 mb-5">
              <MapPin size={20} className="text-[#24583b]" />

              <h2 className="font-semibold text-[#173b29]">
                Shipping Address
              </h2>
            </div>

            <div className="text-sm text-gray-600 space-y-2">
              <p className="font-semibold text-gray-800">
                {address.fullName}
              </p>

              <p>{address.phone}</p>
              <p>{address.address}</p>

              <p>
                {address.city}, {address.state} - {address.postalCode}
              </p>

              <p>{address.country || "India"}</p>
            </div>

          </section>

        </div>

        {/* RIGHT COLUMN */}
        <div className="space-y-6">

          {/* ORDER STATUS */}
          <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">

            <h2 className="font-semibold text-[#173b29] mb-5">
              Order Status
            </h2>

            <span className={`inline-flex px-3 py-2 rounded-full text-xs font-semibold capitalize ${getStatusStyle(order.orderStatus)}`}>
              {order.orderStatus}
            </span>

            <label className="block text-sm font-medium text-gray-700 mt-5 mb-2">
              Update Order Status
            </label>

            <select
              value={order.orderStatus}
              disabled={
                updating || order.orderStatus === "cancelled"
              }
              onChange={(e) => handleStatusUpdate(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-[#24583b] capitalize disabled:opacity-60"
            >
              {ORDER_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </option>
              ))}
            </select>

            {updating && (
              <p className="text-xs text-gray-400 mt-2">
                Updating order status...
              </p>
            )}

            {order.orderStatus === "cancelled" && (
              <p className="text-xs text-red-500 mt-3">
                This order has been cancelled.
              </p>
            )}

          </section>

          {/* PAYMENT */}
          <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">

            <div className="flex items-center gap-2 mb-5">
              <CreditCard size={20} className="text-[#24583b]" />

              <h2 className="font-semibold text-[#173b29]">
                Payment Information
              </h2>
            </div>

            <div className="space-y-4">

              <InfoItem
                label="Payment Method"
                value={order.paymentMethod?.toUpperCase() || "N/A"}
              />

              <div>
                <p className="text-xs text-gray-400 mb-2">
                  Payment Status
                </p>

                <span className={`inline-flex px-3 py-2 rounded-full text-xs font-semibold capitalize ${getPaymentStyle(order.paymentStatus)}`}>
                  {order.paymentStatus}
                </span>
              </div>

              <InfoItem
                label="Paid At"
                value={order.paidAt ? formatDate(order.paidAt) : "Not paid"}
              />

              {order.razorpayPaymentId && (
                <InfoItem
                  label="Razorpay Payment ID"
                  value={order.razorpayPaymentId}
                />
              )}

            </div>

          </section>

          {/* PRICE SUMMARY */}
          <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">

            <h2 className="font-semibold text-[#173b29] mb-5">
              Price Summary
            </h2>

            <div className="space-y-3 text-sm">

              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>{formatPrice(order.subtotal)}</span>
              </div>

              <div className="flex justify-between text-gray-600">
                <span>Shipping Fee</span>
                <span>{formatPrice(order.shippingFee)}</span>
              </div>

              <div className="border-t border-gray-100 pt-4 flex justify-between font-bold text-[#173b29]">
                <span>Total Amount</span>
                <span>{formatPrice(order.totalPrice)}</span>
              </div>

            </div>

          </section>

        </div>

      </div>

    </div>
  );
};

// SUMMARY CARD
const SummaryCard = ({ icon, label, value }) => (
  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">

    <div className="flex items-center justify-between">
      <p className="text-sm text-gray-500">{label}</p>

      <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-[#edf4ee] text-[#24583b]">
        {icon}
      </div>
    </div>

    <h3 className="font-bold text-xl text-[#173b29] mt-3">
      {value}
    </h3>

  </div>
);

// INFORMATION ITEM
const InfoItem = ({ label, value, icon }) => (
  <div>
    <p className="text-xs text-gray-400 mb-1">{label}</p>

    <div className="flex items-center gap-2 text-sm text-gray-700 break-all">
      {icon}
      <span>{value}</span>
    </div>
  </div>
);

export default OrderDetails;

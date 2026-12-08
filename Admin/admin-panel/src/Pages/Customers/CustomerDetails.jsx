
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  CalendarDays,
  ShoppingBag,
  MapPin,
  Eye,
  RefreshCw,
} from "lucide-react";

import { getCustomerById } from "../../Services/customerApi";

const CustomerDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [customer, setCustomer] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchCustomer = async () => {
  try {
    setLoading(true);

    const response = await getCustomerById(id);

    setCustomer(response.customer);
    setOrders(response.orders || []);
  } catch (error) {
    console.error("Customer details error:", error);

    toast.error(
      error.response?.data?.message ||
        "Failed to load customer details"
    );
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    fetchCustomer();
  }, [id]);

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatCurrency = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN")}`;

  if (loading) {
    return (
      <div className="py-20 text-center text-gray-500">
        Loading customer details...
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="bg-white rounded-2xl p-10 text-center">
        <User size={35} className="mx-auto text-gray-300 mb-3" />
        <p className="text-gray-600 font-medium">
          Customer not found
        </p>

        <button
          onClick={() => navigate("/admin/customers")}
          className="mt-4 text-sm text-[#315E40] font-semibold"
        >
          Back to Customers
        </button>
      </div>
    );
  }

  const totalSpent = orders
    .filter((order) => order.orderStatus !== "cancelled")
    .reduce((total, order) => total + (order.totalPrice || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/admin/customers")}
            className="p-2.5 rounded-xl border border-gray-200 hover:bg-gray-50"
          >
            <ArrowLeft size={19} />
          </button>

          <div>
            <h1 className="text-2xl font-bold text-[#173D2A]">
              Customer Details
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              View customer profile and order history.
            </p>
          </div>
        </div>

        <button
  onClick={fetchCustomer}
  disabled={loading}
  className="flex items-center justify-center gap-2 px-4 py-2.5 border border-gray-200 rounded-xl text-sm hover:bg-gray-50 disabled:opacity-50"
>
  <RefreshCw
    size={15}
    className={loading ? "animate-spin" : ""}
  />
  {loading ? "Refreshing..." : "Refresh"}
</button>
      </div>

      {/* Customer Profile */}
      <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <div className="w-20 h-20 rounded-2xl bg-[#EAF1E8] text-[#315E40] flex items-center justify-center text-3xl font-bold">
            {customer.userName?.charAt(0)?.toUpperCase() || "C"}
          </div>

          <div className="flex-1">
            <h2 className="text-xl font-bold text-gray-800">
              {customer.userName}
            </h2>

            <p className="text-sm text-gray-500 mt-1">
              Customer ID: {customer._id}
            </p>

            <div className="flex flex-wrap items-center gap-2 mt-3">
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  customer.isActive
                    ? "bg-green-50 text-green-700"
                    : "bg-red-50 text-red-600"
                }`}
              >
                {customer.isActive ? "Active Account" : "Inactive Account"}
              </span>

              <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold capitalize">
                {customer.authProvider || "local"} Login
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Total Orders"
          value={orders.length}
          icon={<ShoppingBag size={21} />}
        />

        <StatCard
          title="Total Spent"
          value={formatCurrency(totalSpent)}
          icon={<ShoppingBag size={21} />}
        />

        <StatCard
          title="Customer Since"
          value={formatDate(customer.createdAt)}
          icon={<CalendarDays size={21} />}
        />
      </div>

      {/* Personal Information */}
      <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-[#173D2A] mb-5">
          Personal Information
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <InfoItem
            icon={<User size={18} />}
            label="Full Name"
            value={customer.userName}
          />

          <InfoItem
            icon={<Mail size={18} />}
            label="Email Address"
            value={customer.email}
          />

          <InfoItem
            icon={<Phone size={18} />}
            label="Mobile Number"
            value={customer.mobilenumber || "Not provided"}
          />

          <InfoItem
            icon={<CalendarDays size={18} />}
            label="Registration Date"
            value={formatDate(customer.createdAt)}
          />
        </div>
      </div>

      {/* Order History */}
      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-5 py-5 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-[#173D2A]">
            Order History
          </h2>

          <p className="text-sm text-gray-500 mt-1">
            {orders.length} orders placed by this customer
          </p>
        </div>

        {orders.length === 0 ? (
          <div className="py-14 text-center">
            <ShoppingBag
              size={35}
              className="mx-auto text-gray-300 mb-3"
            />

            <p className="font-medium text-gray-600">
              No orders found
            </p>

            <p className="text-sm text-gray-400 mt-1">
              This customer hasn't placed any orders yet.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-[#F7F9F6] text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4">Order ID</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Items</th>
                  <th className="px-5 py-4">Amount</th>
                  <th className="px-5 py-4">Payment</th>
                  <th className="px-5 py-4">Order Status</th>
                  <th className="px-5 py-4 text-right">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {orders.map((order) => (
                  <tr key={order._id} className="hover:bg-gray-50">
                    <td className="px-5 py-4 text-sm font-semibold text-gray-700">
                      #{order._id.slice(-8).toUpperCase()}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {formatDate(order.createdAt)}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {order.orderItems?.length || 0} products
                    </td>

                    <td className="px-5 py-4 text-sm font-semibold text-gray-800">
                      {formatCurrency(order.totalPrice)}
                    </td>

                    <td className="px-5 py-4">
                      <span className="text-xs font-semibold capitalize text-gray-600">
                        {order.paymentStatus}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold capitalize">
                        {order.orderStatus}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() =>
                          navigate(`/admin/orders/${order._id}`)
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#EAF1E8] text-[#315E40] text-xs font-semibold hover:bg-[#DDEADB]"
                      >
                        <Eye size={14} />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon }) => (
  <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
    <div className="flex items-center justify-between gap-3">
      <div>
        <p className="text-sm text-gray-500">{title}</p>
        <h3 className="text-xl font-bold text-[#173D2A] mt-2">
          {value}
        </h3>
      </div>

      <div className="w-11 h-11 rounded-xl bg-[#EAF1E8] text-[#315E40] flex items-center justify-center">
        {icon}
      </div>
    </div>
  </div>
);

const InfoItem = ({ icon, label, value }) => (
  <div className="flex items-start gap-3">
    <div className="w-10 h-10 rounded-xl bg-[#F3F6F1] text-[#315E40] flex items-center justify-center">
      {icon}
    </div>

    <div>
      <p className="text-xs text-gray-400">{label}</p>
      <p className="text-sm font-semibold text-gray-700 mt-1 break-all">
        {value || "—"}
      </p>
    </div>
  </div>
);

export default CustomerDetails;

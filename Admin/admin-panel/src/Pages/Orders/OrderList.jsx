
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Search,
    RefreshCw,
    ShoppingBag,
    Clock,
    CheckCircle,
    Package,
    Eye,
    AlertCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import {
    getAllOrders,
    updateOrderStatus,
} from "../../Services/orderApi";

const OrderList = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState(null);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [paymentFilter, setPaymentFilter] = useState("all");
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const fetchOrders = async () => {
    try {
        setLoading(true);
        setError("");

        const response = await getAllOrders();
        setOrders(response.orders || []);
    } catch (err) {
        console.error("Fetch orders error:", err);

        const message =
            err.response?.data?.message ||
            "Unable to load orders";

        setError(message);
        toast.error(message);
    } finally {
        setLoading(false);
    }
};

    useEffect(() => {
        fetchOrders();
    }, []);

    const stats = useMemo(() => ({
        total: orders.length,
        pending: orders.filter(
            (order) => order.orderStatus === "pending"
        ).length,
        processing: orders.filter(
            (order) => order.orderStatus === "processing"
        ).length,
        delivered: orders.filter(
            (order) => order.orderStatus === "delivered"
        ).length,
    }), [orders]);

    const filteredOrders = useMemo(() => {
        return orders.filter((order) => {
            const customer = order.user || {};

            const searchValue = [
                order._id,
                customer.userName,
                customer.email,
                order.shippingAddress?.fullName,
                order.shippingAddress?.phone,
            ].join(" ").toLowerCase();

            const matchesSearch = searchValue.includes(
                search.toLowerCase().trim()
            );

            const matchesStatus =
                statusFilter === "all" ||
                order.orderStatus === statusFilter;

            const matchesPayment =
                paymentFilter === "all" ||
                order.paymentStatus === paymentFilter;

            return matchesSearch && matchesStatus && matchesPayment;
        });
    }, [orders, search, statusFilter, paymentFilter]);

   const handleStatusChange = async (orderId, orderStatus) => {
    const toastId = toast.loading("Updating order status...");

    try {
        setUpdatingId(orderId);

        const response = await updateOrderStatus(
            orderId,
            orderStatus
        );

        setOrders((prev) =>
            prev.map((order) =>
                order._id === orderId
                    ? { ...order, ...response.order }
                    : order
            )
        );

        toast.success(
            `Order status updated to ${orderStatus}!`,
            { id: toastId }
        );
    } catch (err) {
        console.error("Update order status error:", err);

        const message =
            err.response?.data?.message ||
            "Unable to update order status";

        toast.error(message, { id: toastId });
    } finally {
        setUpdatingId(null);
    }
};

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    const formatPrice = (price) => {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 0,
        }).format(price || 0);
    };

    const statusStyle = (status) => {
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

    const paymentStyle = (status) => {
        const styles = {
            pending: "bg-amber-50 text-amber-700",
            paid: "bg-green-50 text-green-700",
            failed: "bg-red-50 text-red-700",
        };

        return styles[status] || "bg-gray-100 text-gray-600";
    };

    return (
        <div className="space-y-6">

            {/* HEADER */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-[#173b29]">
                        Orders
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">
                        Manage and track customer orders
                    </p>
                </div>

                <button
                    onClick={fetchOrders}
                    disabled={loading}
                    className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#173b29] text-white hover:bg-[#24583b] disabled:opacity-60"
                >
                    <RefreshCw
                        size={17}
                        className={loading ? "animate-spin" : ""}
                    />
                    Refresh
                </button>
            </div>

            {/* STATISTICS */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">

                <StatCard
                    title="Total Orders"
                    value={stats.total}
                    icon={<ShoppingBag size={21} />}
                />

                <StatCard
                    title="Pending"
                    value={stats.pending}
                    icon={<Clock size={21} />}
                />

                <StatCard
                    title="Processing"
                    value={stats.processing}
                    icon={<Package size={21} />}
                />

                <StatCard
                    title="Delivered"
                    value={stats.delivered}
                    icon={<CheckCircle size={21} />}
                />

            </div>

            {/* FILTERS */}
            <div className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm">

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">

                    <div className="relative">
                        <Search
                            size={18}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                        />

                        <input
                            type="text"
                            placeholder="Search order, customer..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-[#24583b]"
                        />
                    </div>

                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-[#24583b]"
                    >
                        <option value="all">All Order Status</option>
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="processing">Processing</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                    </select>

                    <select
                        value={paymentFilter}
                        onChange={(e) => setPaymentFilter(e.target.value)}
                        className="px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-[#24583b]"
                    >
                        <option value="all">All Payment Status</option>
                        <option value="pending">Pending</option>
                        <option value="paid">Paid</option>
                        <option value="failed">Failed</option>
                    </select>

                </div>
            </div>

            {/* ORDERS TABLE */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">

                <div className="flex items-center justify-between p-5 border-b border-gray-100">
                    <h2 className="font-semibold text-[#173b29]">
                        All Orders
                    </h2>

                    <span className="text-sm text-gray-500">
                        {filteredOrders.length} orders
                    </span>
                </div>

                {error ? (
                    <div className="p-10 text-center">
                        <AlertCircle
                            size={35}
                            className="mx-auto text-red-500 mb-3"
                        />
                        <p className="text-red-600">{error}</p>
                        <button
                            onClick={fetchOrders}
                            className="mt-3 text-sm text-[#24583b] font-semibold"
                        >
                            Try Again
                        </button>
                    </div>
                ) : loading ? (
                    <div className="p-12 text-center text-gray-500">
                        <RefreshCw
                            size={25}
                            className="animate-spin mx-auto mb-3"
                        />
                        Loading orders...
                    </div>
                ) : filteredOrders.length === 0 ? (
                    <div className="p-12 text-center">
                        <ShoppingBag
                            size={40}
                            className="mx-auto text-gray-300 mb-3"
                        />
                        <p className="font-medium text-gray-600">
                            No orders found
                        </p>
                        <p className="text-sm text-gray-400 mt-1">
                            Try changing your search or filters.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">

                        <table className="w-full min-w-[1050px] text-left">

                            <thead className="bg-[#f7f9f6] text-gray-500 text-xs uppercase">
                                <tr>
                                    <th className="px-5 py-4">Order ID</th>
                                    <th className="px-5 py-4">Customer</th>
                                    <th className="px-5 py-4">Products</th>
                                    <th className="px-5 py-4">Date</th>
                                    <th className="px-5 py-4">Total</th>
                                    <th className="px-5 py-4">Payment</th>
                                    <th className="px-5 py-4">Order Status</th>
                                    <th className="px-5 py-4">Action</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">

                                {filteredOrders.map((order) => {
                                    const customer = order.user || {};

                                    return (
                                        <tr
                                            key={order._id}
                                            className="hover:bg-[#fafcf9] transition"
                                        >

                                            <td className="px-5 py-4">
                                                <p className="font-semibold text-[#173b29]">
                                                    #{order._id.slice(-8).toUpperCase()}
                                                </p>
                                                <p className="text-xs text-gray-400 mt-1">
                                                    {order.orderItems?.length || 0} items
                                                </p>
                                            </td>

                                            <td className="px-5 py-4">
                                                <p className="font-medium text-gray-800">
                                                    {order.shippingAddress?.fullName ||
                                                        customer.userName ||
                                                        "Customer"}
                                                </p>
                                                <p className="text-xs text-gray-400 mt-1">
                                                    {customer.email ||
                                                        order.shippingAddress?.phone ||
                                                        "No contact"}
                                                </p>
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="space-y-1">
                                                    {order.orderItems?.slice(0, 2).map((item, index) => (
                                                        <p
                                                            key={index}
                                                            className="text-sm text-gray-600"
                                                        >
                                                            {item.name} × {item.quantity}
                                                        </p>
                                                    ))}

                                                    {order.orderItems?.length > 2 && (
                                                        <p className="text-xs text-gray-400">
                                                            +{order.orderItems.length - 2} more
                                                        </p>
                                                    )}
                                                </div>
                                            </td>

                                            <td className="px-5 py-4 text-sm text-gray-600">
                                                {formatDate(order.createdAt)}
                                            </td>

                                            <td className="px-5 py-4 font-semibold text-gray-800">
                                                {formatPrice(order.totalPrice)}
                                            </td>

                                            <td className="px-5 py-4">
                                                <span className={`px-3 py-1.5 rounded-full text-xs font-semibold capitalize ${paymentStyle(order.paymentStatus)}`}>
                                                    {order.paymentStatus}
                                                </span>
                                                <p className="text-xs text-gray-400 mt-2 uppercase">
                                                    {order.paymentMethod}
                                                </p>
                                            </td>

                                            <td className="px-5 py-4">
                                                <select
                                                    value={order.orderStatus}
                                                    disabled={
                                                        updatingId === order._id ||
                                                        order.orderStatus === "cancelled"
                                                    }
                                                    onChange={(e) =>
                                                        handleStatusChange(
                                                            order._id,
                                                            e.target.value
                                                        )
                                                    }
                                                    className={`px-3 py-2 rounded-lg text-xs font-semibold capitalize border-0 outline-none cursor-pointer disabled:opacity-60 ${statusStyle(order.orderStatus)}`}
                                                >
                                                    <option value="pending">Pending</option>
                                                    <option value="confirmed">Confirmed</option>
                                                    <option value="processing">Processing</option>
                                                    <option value="shipped">Shipped</option>
                                                    <option value="delivered">Delivered</option>
                                                    <option value="cancelled">Cancelled</option>
                                                </select>

                                                {updatingId === order._id && (
                                                    <p className="text-xs text-gray-400 mt-1">
                                                        Updating...
                                                    </p>
                                                )}
                                            </td>
                                            <td className="px-5 py-4">
                                                <button
                                                    onClick={() => navigate(`/admin/orders/${order._id}`)}
                                                    className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#edf4ee] text-[#24583b] text-xs font-semibold hover:bg-[#dcebdd]"
                                                >
                                                    <Eye size={15} />
                                                    View Details
                                                </button>
                                            </td>

                                        </tr>
                                    );
                                })}

                            </tbody>
                        </table>

                    </div>
                )}

            </div>

        </div>
    );
};

// STAT CARD
const StatCard = ({ title, value, icon }) => (
    <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
        <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">{title}</p>
            <div className="w-10 h-10 rounded-xl bg-[#edf4ee] text-[#24583b] flex items-center justify-center">
                {icon}
            </div>
        </div>

        <h3 className="text-2xl font-bold text-[#173b29] mt-3">
            {value}
        </h3>
    </div>
);

export default OrderList;

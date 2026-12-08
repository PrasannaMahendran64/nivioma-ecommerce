
import { useEffect, useState } from "react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

import {
  IndianRupee,
  ShoppingBag,
  Users,
  Package,
  Clock,
  CheckCircle,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";

import { useAdmin } from "../../Context/AdminContext";

import {
  getDashboardStats,
  getSalesAnalytics,
  getRecentOrders,
  getTopProducts,
  getLowStockProducts,
} from "../../Services/dashboardApi";

const currency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount || 0);

const Dashboard = () => {
  const { admin } = useAdmin();

  const [stats, setStats] = useState(null);
  const [sales, setSales] = useState([]);
  const [orders, setOrders] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [lowStock, setLowStock] = useState([]);

  const [period, setPeriod] = useState("7d");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const [
        statsRes,
        salesRes,
        ordersRes,
        productsRes,
        stockRes,
      ] = await Promise.all([
        getDashboardStats(),
        getSalesAnalytics(period),
        getRecentOrders(),
        getTopProducts(),
        getLowStockProducts(),
      ]);

      setStats(statsRes.data.stats);
      setSales(salesRes.data.sales);
      setOrders(ordersRes.data.orders);
      setTopProducts(productsRes.data.products);
      setLowStock(stockRes.data.products);

    } catch (err) {
      console.error("Dashboard error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, [period]);

  const cards = [
    {
      title: "Total Revenue",
      value: currency(stats?.totalRevenue),
      icon: IndianRupee,
      color: "bg-green-100 text-green-700",
    },
    {
      title: "Total Orders",
      value: stats?.totalOrders ?? 0,
      icon: ShoppingBag,
      color: "bg-blue-100 text-blue-700",
    },
    {
      title: "Total Customers",
      value: stats?.totalCustomers ?? 0,
      icon: Users,
      color: "bg-purple-100 text-purple-700",
    },
    {
      title: "Total Products",
      value: stats?.totalProducts ?? 0,
      icon: Package,
      color: "bg-orange-100 text-orange-700",
    },
  ];

  const chartData = sales.map((item) => ({
    date: item._id,
    revenue: item.revenue,
    orders: item.orders,
  }));

  const formatDate = (date) => {
    if (period === "12m") {
      const [year, month] = date.split("-");
      return new Date(
        Number(year),
        Number(month) - 1
      ).toLocaleDateString("en-IN", {
        month: "short",
        year: "2-digit",
      });
    }

    return new Date(`${date}T00:00:00`).toLocaleDateString(
      "en-IN",
      { day: "numeric", month: "short" }
    );
  };

  const statusStyle = {
    pending: "bg-yellow-100 text-yellow-700",
    confirmed: "bg-blue-100 text-blue-700",
    processing: "bg-purple-100 text-purple-700",
    shipped: "bg-indigo-100 text-indigo-700",
    delivered: "bg-green-100 text-green-700",
  };

  if (loading && !stats) {
    return (
      <div className="flex min-h-96 items-center justify-center">
        <RefreshCw className="animate-spin text-[#173d2b]" size={32} />
      </div>
    );
  }

  return (
    <div className="space-y-7">

      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-gray-500">Welcome back,</p>

          <h1 className="mt-1 text-2xl font-semibold text-[#173d2b]">
            {admin?.name} 👋
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Here's what's happening with your Nivioma store.
          </p>
        </div>

        <button
          onClick={loadDashboard}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border bg-white px-4 py-2.5 text-sm font-medium text-[#173d2b] hover:bg-gray-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* STAT CARDS */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className={`rounded-xl p-3 ${card.color}`}>
                  <Icon size={22} />
                </div>
              </div>

              <p className="mt-5 text-sm text-gray-500">
                {card.title}
              </p>

              <h2 className="mt-1 text-2xl font-bold text-[#173d2b]">
                {card.value}
              </h2>
            </div>
          );
        })}
      </div>

      {/* ORDER SUMMARY */}
      <div className="grid gap-5 sm:grid-cols-3">

        <div className="flex items-center gap-4 rounded-2xl bg-white p-5 shadow-sm">
          <div className="rounded-xl bg-yellow-100 p-3 text-yellow-700">
            <Clock size={23} />
          </div>

          <div>
            <p className="text-sm text-gray-500">Pending Orders</p>
            <h3 className="text-2xl font-bold text-[#173d2b]">
              {stats?.pendingOrders ?? 0}
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl bg-white p-5 shadow-sm">
          <div className="rounded-xl bg-green-100 p-3 text-green-700">
            <CheckCircle size={23} />
          </div>

          <div>
            <p className="text-sm text-gray-500">Delivered Orders</p>
            <h3 className="text-2xl font-bold text-[#173d2b]">
              {stats?.deliveredOrders ?? 0}
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl bg-white p-5 shadow-sm">
          <div className="rounded-xl bg-red-100 p-3 text-red-600">
            <AlertTriangle size={23} />
          </div>

          <div>
            <p className="text-sm text-gray-500">Low Stock Products</p>
            <h3 className="text-2xl font-bold text-[#173d2b]">
              {stats?.lowStockProducts ?? 0}
            </h3>
          </div>
        </div>
      </div>

      {/* SALES ANALYTICS */}
      <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">

        <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-[#173d2b]">
              Sales Overview
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Paid revenue from your Nivioma store
            </p>
          </div>

          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#173d2b]"
          >
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="12m">Last 12 Months</option>
          </select>
        </div>

        <div className="h-72 w-full">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient
                    id="salesGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="5%"
                      stopColor="#23834D"
                      stopOpacity={0.3}
                    />
                    <stop
                      offset="95%"
                      stopColor="#23834D"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                />

                <XAxis
                  dataKey="date"
                  tickFormatter={formatDate}
                  tick={{ fontSize: 12 }}
                />

                <YAxis
                  tickFormatter={(value) => `₹${value}`}
                  tick={{ fontSize: 12 }}
                />

                <Tooltip
                  formatter={(value) => currency(value)}
                  labelFormatter={formatDate}
                />

                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#23834D"
                  strokeWidth={3}
                  fill="url(#salesGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-gray-400">
              No paid sales data available for this period.
            </div>
          )}
        </div>
      </div>

      {/* RECENT ORDERS */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

        <div className="border-b p-5">
          <h2 className="font-semibold text-[#173d2b]">
            Recent Orders
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left text-sm">
            <thead className="bg-gray-50 text-gray-500">
              <tr>
                <th className="p-4">Customer</th>
                <th className="p-4">Items</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Payment</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>

            <tbody>
              {orders.map((order) => (
                <tr key={order._id} className="border-t">
                  <td className="p-4 font-medium text-gray-800">
                    {order.user?.userName || "Customer unavailable"}
                  </td>

                  <td className="p-4 text-gray-600">
                    {order.orderItems?.length || 0} items
                  </td>

                  <td className="p-4 font-semibold">
                    {currency(order.totalPrice)}
                  </td>

                  <td className="p-4 capitalize">
                    {order.paymentStatus}
                  </td>

                  <td className="p-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        statusStyle[order.orderStatus] ||
                        "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {order.orderStatus}
                    </span>
                  </td>
                </tr>
              ))}

              {orders.length === 0 && (
                <tr>
                  <td
                    colSpan="5"
                    className="p-8 text-center text-gray-400"
                  >
                    No orders available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* TOP PRODUCTS AND LOW STOCK */}
      <div className="grid gap-5 xl:grid-cols-2">

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <h2 className="mb-5 font-semibold text-[#173d2b]">
            Top Selling Products
          </h2>

          <div className="space-y-4">
            {topProducts.map((product, index) => (
              <div
                key={product._id || index}
                className="flex items-center gap-3 border-b pb-3 last:border-0"
              >
                <span className="font-semibold text-gray-400">
                  #{index + 1}
                </span>

                {product.images ? (
                  <img
                    src={product.images}
                    alt={product.name}
                    className="h-12 w-12 rounded-lg object-cover"
                  />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gray-100">
                    <Package size={20} />
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-gray-800">
                    {product.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {product.totalSold} units sold
                  </p>
                </div>

                <p className="text-sm font-semibold text-[#173d2b]">
                  {currency(product.totalSales)}
                </p>
              </div>
            ))}

            {topProducts.length === 0 && (
              <p className="py-8 text-center text-sm text-gray-400">
                No sales available.
              </p>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <h2 className="mb-5 font-semibold text-[#173d2b]">
            Low Stock Alerts
          </h2>

          <div className="space-y-4">
            {lowStock.map((product) => (
              <div
                key={product._id}
                className="flex items-center gap-3 border-b pb-3 last:border-0"
              >
                {product.images?.[0] ? (
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="h-12 w-12 rounded-lg object-cover"
                  />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gray-100">
                    <Package size={20} />
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-gray-800">
                    {product.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    SKU: {product.sku || "N/A"}
                  </p>
                </div>

                <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-600">
                  {product.stock} left
                </span>
              </div>
            ))}

            {lowStock.length === 0 && (
              <p className="py-8 text-center text-sm text-gray-400">
                No low stock products.
              </p>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};

export default Dashboard;

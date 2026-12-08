
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  Search,
  Users,
  UserCheck,
  UserX,
  Eye,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Mail,
  Phone,
  CalendarDays,
} from "lucide-react";

import {
  getAllCustomers,
  updateCustomerStatus,
} from "../../Services/customerApi";

const CustomerList = () => {
  const navigate = useNavigate();

  const [customers, setCustomers] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inactive: 0,
  });

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const limit = 10;

 const fetchCustomers = async () => {
  try {
    setLoading(true);

    const response = await getAllCustomers({
      search,
      status,
      page,
      limit,
    });

    const list = response.customers || [];

    setCustomers(list);
    setTotalPages(response.pagination?.totalPages || 1);

    setStats({
      total: response.pagination?.totalCustomers || 0,
      active: list.filter((customer) => customer.isActive).length,
      inactive: list.filter((customer) => !customer.isActive).length,
    });
  } catch (error) {
    console.error("Fetch customers error:", error);

    toast.error(
      error.response?.data?.message ||
      "Failed to load customers"
    );
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    fetchCustomers();
  }, [search, status, page]);

  const handleStatusChange = async (customer) => {
  const newStatus = !customer.isActive;

  const confirmed = await new Promise((resolve) => {
  toast(
    (t) => (
      <div className="flex flex-col gap-3">
        <p className="font-medium text-sm">
          Are you sure you want to {newStatus ? "activate" : "deactivate"}{" "}
          {customer.userName}?
        </p>

        <div className="flex justify-end gap-2">
          <button
            onClick={() => {
              toast.dismiss(t.id);
              resolve(false);
            }}
            className="px-3 py-1.5 rounded-lg text-sm bg-gray-200 text-gray-700"
          >
            Cancel
          </button>

          <button
            onClick={() => {
              toast.dismiss(t.id);
              resolve(true);
            }}
            className="px-3 py-1.5 rounded-lg text-sm bg-green-800 text-white"
          >
            Confirm
          </button>
        </div>
      </div>
    ),
    { duration: Infinity }
  );
});


  if (!confirmed) return;

  const toastId = toast.loading(
    newStatus
      ? "Activating customer..."
      : "Deactivating customer..."
  );

  try {
    setUpdatingId(customer._id);

    await updateCustomerStatus(customer._id, newStatus);

    toast.success(
      newStatus
        ? "Customer activated successfully!"
        : "Customer deactivated successfully!",
      { id: toastId }
    );

    await fetchCustomers();
  } catch (error) {
    console.error("Update customer status error:", error);

    toast.error(
      error.response?.data?.message ||
      "Failed to update customer status",
      { id: toastId }
    );
  } finally {
    setUpdatingId(null);
  }
};

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#173D2A]">
            Customers
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage your registered Nivioma customers.
          </p>
        </div>

        <button
          onClick={fetchCustomers}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard
          title="Total Customers"
          value={stats.total}
          icon={<Users size={21} />}
          color="bg-blue-50 text-blue-600"
        />

        <StatCard
          title="Active Customers"
          value={stats.active}
          icon={<UserCheck size={21} />}
          color="bg-green-50 text-green-600"
        />

        <StatCard
          title="Inactive Customers"
          value={stats.inactive}
          icon={<UserX size={21} />}
          color="bg-orange-50 text-orange-600"
        />
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              placeholder="Search name, email or phone..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-[#315E40] text-sm"
            />
          </div>

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-[#315E40] text-sm bg-white"
          >
            <option value="all">All Customers</option>
            <option value="active">Active Customers</option>
            <option value="inactive">Inactive Customers</option>
          </select>
        </div>
      </div>

      {/* Customers Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-[#173D2A]">
            Customer List
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            {stats.total} customers found
          </p>
        </div>

        {loading ? (
          <div className="py-16 text-center text-gray-500">
            Loading customers...
          </div>
        ) : customers.length === 0 ? (
          <div className="py-16 text-center">
            <Users
              size={35}
              className="mx-auto text-gray-300 mb-3"
            />
            <p className="font-medium text-gray-600">
              No customers found
            </p>
            <p className="text-sm text-gray-400 mt-1">
              Try changing your search or filters.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[950px] text-left">
                <thead className="bg-[#F7F9F6] text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-5 py-4">Customer</th>
                    <th className="px-5 py-4">Contact</th>
                    <th className="px-5 py-4">Login Method</th>
                    <th className="px-5 py-4">Joined Date</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {customers.map((customer) => (
                    <tr
                      key={customer._id}
                      className="hover:bg-gray-50/70"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-[#EAF1E8] text-[#315E40] flex items-center justify-center font-semibold">
                            {customer.userName
                              ?.charAt(0)
                              ?.toUpperCase() || "C"}
                          </div>

                          <div>
                            <p className="font-semibold text-gray-800">
                              {customer.userName}
                            </p>
                            <p className="text-xs text-gray-400">
                              #{customer._id.slice(-6).toUpperCase()}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <div className="space-y-1">
                          <p className="flex items-center gap-2 text-sm text-gray-700">
                            <Mail size={14} className="text-gray-400" />
                            {customer.email}
                          </p>

                          <p className="flex items-center gap-2 text-xs text-gray-500">
                            <Phone size={13} className="text-gray-400" />
                            {customer.mobilenumber || "Not provided"}
                          </p>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span className="capitalize text-sm text-gray-600">
                          {customer.authProvider || "local"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span className="flex items-center gap-2 text-sm text-gray-600">
                          <CalendarDays
                            size={14}
                            className="text-gray-400"
                          />
                          {formatDate(customer.createdAt)}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${
                            customer.isActive
                              ? "bg-green-50 text-green-700"
                              : "bg-red-50 text-red-600"
                          }`}
                        >
                          {customer.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() =>
                              navigate(
                                `/admin/customers/${customer._id}`
                              )
                            }
                            title="View customer"
                            className="p-2 rounded-lg text-blue-600 hover:bg-blue-50"
                          >
                            <Eye size={17} />
                          </button>

                          <button
                            onClick={() =>
                              handleStatusChange(customer)
                            }
                            disabled={updatingId === customer._id}
                            className={`px-3 py-2 rounded-lg text-xs font-semibold disabled:opacity-50 ${
                              customer.isActive
                                ? "bg-red-50 text-red-600 hover:bg-red-100"
                                : "bg-green-50 text-green-700 hover:bg-green-100"
                            }`}
                          >
                            {updatingId === customer._id
                              ? "Updating..."
                              : customer.isActive
                                ? "Deactivate"
                                : "Activate"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-4 border-t border-gray-100">
              <p className="text-sm text-gray-500">
                Page {page} of {totalPages}
              </p>

              <div className="flex items-center gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((prev) => prev - 1)}
                  className="p-2 rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50"
                >
                  <ChevronLeft size={17} />
                </button>

                <span className="text-sm font-medium text-gray-700">
                  {page}
                </span>

                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage((prev) => prev + 1)}
                  className="p-2 rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50"
                >
                  <ChevronRight size={17} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon, color }) => (
  <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-gray-500">{title}</p>
        <h3 className="text-2xl font-bold text-[#173D2A] mt-2">
          {value}
        </h3>
      </div>

      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
        {icon}
      </div>
    </div>
  </div>
);

export default CustomerList;

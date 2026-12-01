
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FiUser,
  FiPackage,
  FiMapPin,
  FiHeart,
  FiLogOut,
  FiArrowRight,
  FiEdit2,
  FiShoppingBag,
  FiLoader,
} from "react-icons/fi";
import toast from "react-hot-toast";
import { API_URL as API } from "../../utils/constants";

const MyAccount = () => {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");

  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchAccount = async () => {
      try {
        if (!token) {
          navigate("/login");
          return;
        }

        const headers = {
          Authorization: `Bearer ${token}`,
        };

        const [userResponse, ordersResponse] = await Promise.allSettled([
          fetch(`${API}/auth/me`, { headers }),
          fetch(`${API}/orders/my-orders`, { headers }),
        ]);

        if (userResponse.status === "fulfilled") {
          const res = userResponse.value;

          if (res.ok) {
            const data = await res.json();
            setUser(data.user || data.data || data);
          } else if (res.status === 401) {
            toast.error("Please login again");
            navigate("/login");
            return;
          }
        }

        if (ordersResponse.status === "fulfilled") {
          const res = ordersResponse.value;

          if (res.ok) {
            const data = await res.json();
            setOrders(
              data.orders ||
              data.data?.orders ||
              data.data ||
              []
            );
          }
        }
      } catch (error) {
        console.error("Account loading error:", error);
        toast.error("Unable to load account information");
      } finally {
        setLoading(false);
      }
    };

    fetchAccount();
  }, [navigate, token]);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.dispatchEvent(new Event("authChange"));
    toast.success("Logged out successfully");
    navigate("/");
  };

  const menuItems = [
    { id: "overview", label: "Overview", icon: FiUser },
    { id: "orders", label: "My Orders", icon: FiPackage },
    { id: "addresses", label: "Addresses", icon: FiMapPin },
    { id: "wishlist", label: "Wishlist", icon: FiHeart },
  ];

  const recentOrders = orders.slice(0, 3);

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#F8F7EF]">
        <div className="text-center">
          <FiLoader className="mx-auto animate-spin text-[#718B50]" size={30} />
          <p className="mt-4 text-sm text-[#687565]">
            Preparing your account...
          </p>
        </div>
      </div>
    );
  }

  const displayName =
    user?.userName || user?.name || "Nivioma Customer";

  return (
    <section className="min-h-screen bg-[#F8F7EF] px-4 py-12 sm:px-8 lg:px-16 lg:py-20">
      <div className="mx-auto max-w-[1400px]">

        {/* Header */}
        <div className="mb-12">
          <div className="mb-5 flex items-center gap-3">
            <span className="h-px w-10 bg-[#718B50]" />
            <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#718B50]">
              Your personal space
            </p>
          </div>

          <h1 className="font-serif text-5xl text-[#102819] sm:text-6xl">
            My <span className="italic text-[#718B50]">Account</span>
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-7 text-[#687565]">
            A place to manage your orders, details and your natural
            skincare journey with Nivioma.
          </p>
        </div>

        {/* Profile Banner */}
        <div className="relative mb-10 overflow-hidden rounded-[24px] bg-[#102819] p-7 sm:p-10">
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full border border-white/10" />
          <div className="absolute -right-10 -top-10 h-52 w-52 rounded-full border border-white/10" />

          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-5">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-[#D5E4B8] font-serif text-3xl text-[#102819]">
                {displayName.charAt(0).toUpperCase()}
              </div>

              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-[#D5E4B8]">
                  Welcome back
                </p>

                <h2 className="mt-2 font-serif text-3xl text-white sm:text-4xl">
                  {displayName}
                </h2>

                <p className="mt-2 text-sm text-white/60">
                  {user?.email || "Welcome to Nivioma"}
                </p>
              </div>
            </div>

            <button
              onClick={() => setActiveTab("profile")}
              className="flex items-center gap-3 self-start rounded-full border border-white/20 px-6 py-3 text-xs font-medium text-white transition hover:bg-white hover:text-[#102819] sm:self-center"
            >
              <FiEdit2 size={15} />
              Edit Profile
            </button>
          </div>
        </div>

        {/* Main Layout */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">

          {/* Sidebar */}
          <aside className="lg:col-span-3">
            <div className="rounded-[20px] border border-[#E3E5D9] bg-white p-4">
              <p className="px-4 pb-4 pt-2 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#718B50]">
                Account Menu
              </p>

              <div className="space-y-1">
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;

                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className={`flex w-full items-center justify-between rounded-xl px-4 py-4 text-left transition ${
                        active
                          ? "bg-[#102819] text-white"
                          : "text-[#687565] hover:bg-[#F3F4EC]"
                      }`}
                    >
                      <span className="flex items-center gap-3 text-sm">
                        <Icon size={18} />
                        {item.label}
                      </span>

                      {active && <FiArrowRight size={16} />}
                    </button>
                  );
                })}
              </div>

              <div className="my-4 border-t border-[#E7E9DF]" />

              <button
                onClick={logout}
                className="flex w-full items-center gap-3 rounded-xl px-4 py-4 text-sm text-[#B05B4B] transition hover:bg-[#FBF1EE]"
              >
                <FiLogOut size={18} />
                Logout
              </button>
            </div>

            {/* Sidebar Note */}
            <div className="mt-5 rounded-[20px] bg-[#EAEDE1] p-6">
              <p className="font-serif text-xl italic text-[#102819]">
                Your skin deserves a little kindness.
              </p>

              <p className="mt-3 text-xs leading-6 text-[#687565]">
                Every ritual is a moment to reconnect with yourself.
              </p>
            </div>
          </aside>

          {/* Content */}
          <main className="lg:col-span-9">

            {/* Overview */}
            {activeTab === "overview" && (
              <div className="space-y-8">

                {/* Stats */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="rounded-[20px] border border-[#E3E5D9] bg-white p-6">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#EAEDE1] text-[#718B50]">
                      <FiPackage size={20} />
                    </div>

                    <p className="mt-6 text-xs uppercase tracking-widest text-[#687565]">
                      Total Orders
                    </p>

                    <h3 className="mt-2 font-serif text-4xl text-[#102819]">
                      {orders.length}
                    </h3>
                  </div>

                  <Link
                    to="/wishlist"
                    className="rounded-[20px] border border-[#E3E5D9] bg-white p-6 transition hover:-translate-y-1"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#EAEDE1] text-[#718B50]">
                      <FiHeart size={20} />
                    </div>

                    <p className="mt-6 text-xs uppercase tracking-widest text-[#687565]">
                      Wishlist
                    </p>

                    <h3 className="mt-2 font-serif text-2xl text-[#102819]">
                      Explore favourites
                    </h3>
                  </Link>

                  <Link
                    to="/shop"
                    className="rounded-[20px] border border-[#E3E5D9] bg-white p-6 transition hover:-translate-y-1"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#EAEDE1] text-[#718B50]">
                      <FiShoppingBag size={20} />
                    </div>

                    <p className="mt-6 text-xs uppercase tracking-widest text-[#687565]">
                      Discover
                    </p>

                    <h3 className="mt-2 font-serif text-2xl text-[#102819]">
                      Shop collection
                    </h3>
                  </Link>
                </div>

                {/* Recent Orders */}
                <div className="rounded-[20px] border border-[#E3E5D9] bg-white p-6 sm:p-8">
                  <div className="mb-8 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.25em] text-[#718B50]">
                        Your purchases
                      </p>

                      <h3 className="mt-3 font-serif text-3xl text-[#102819]">
                        Recent Orders
                      </h3>
                    </div>

                    <button
                      onClick={() => setActiveTab("orders")}
                      className="text-xs font-semibold text-[#718B50] transition hover:text-[#102819]"
                    >
                      View all
                    </button>
                  </div>

                  {recentOrders.length === 0 ? (
                    <div className="py-12 text-center">
                      <FiPackage
                        size={35}
                        className="mx-auto text-[#718B50]"
                      />

                      <h4 className="mt-5 font-serif text-2xl text-[#102819]">
                        No orders yet
                      </h4>

                      <p className="mt-3 text-sm text-[#687565]">
                        Your shopping journey starts here.
                      </p>

                      <Link
                        to="/shop"
                        className="mt-6 inline-flex items-center gap-3 rounded-full bg-[#102819] px-6 py-3 text-xs text-white transition hover:bg-[#718B50]"
                      >
                        Explore Products
                        <FiArrowRight />
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {recentOrders.map((order, index) => (
                        <div
                          key={order._id || order.id || index}
                          className="flex flex-col gap-4 border-b border-[#E7E9DF] pb-5 last:border-0 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div>
                            <p className="text-xs text-[#687565]">
                              Order ID
                            </p>

                            <p className="mt-2 break-all text-sm font-medium text-[#102819]">
                              #{order._id || order.id}
                            </p>

                            <p className="mt-2 text-xs text-[#687565]">
                              {order.createdAt
                                ? new Date(order.createdAt).toLocaleDateString()
                                : ""}
                            </p>
                          </div>

                          <div className="flex items-center justify-between gap-4 sm:justify-end">
                            <div>
                              <p className="font-medium text-[#102819]">
                                ₹
                                {order.totalPrice ||
                                  order.totalAmount ||
                                  order.total ||
                                  0}
                              </p>

                              <span className="mt-2 inline-block rounded-full bg-[#EAEDE1] px-3 py-1 text-[10px] uppercase tracking-widest text-[#718B50]">
                                {order.orderStatus ||
                                  order.status ||
                                  "Processing"}
                              </span>
                            </div>

                            <Link
                              to={`/track-order`}
                              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E3E5D9] text-[#102819] transition hover:bg-[#102819] hover:text-white"
                            >
                              <FiArrowRight size={17} />
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Personal Info */}
                <div className="rounded-[20px] border border-[#E3E5D9] bg-white p-6 sm:p-8">
                  <div className="mb-8 flex items-center justify-between">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.25em] text-[#718B50]">
                        Your information
                      </p>

                      <h3 className="mt-3 font-serif text-3xl text-[#102819]">
                        Personal Details
                      </h3>
                    </div>

                    <button
                      onClick={() => setActiveTab("profile")}
                      className="flex items-center gap-2 text-xs text-[#718B50]"
                    >
                      <FiEdit2 />
                      Edit
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <InfoItem label="Full Name" value={displayName} />
                    <InfoItem label="Email Address" value={user?.email} />
                    <InfoItem
                      label="Mobile Number"
                      value={user?.mobilenumber || user?.phone}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Orders */}
            {activeTab === "orders" && (
              <div className="rounded-[20px] border border-[#E3E5D9] bg-white p-6 sm:p-8">
                <p className="text-[10px] uppercase tracking-[0.25em] text-[#718B50]">
                  Purchase history
                </p>

                <h3 className="mt-3 font-serif text-3xl text-[#102819]">
                  My Orders
                </h3>

                {orders.length === 0 ? (
                  <div className="py-16 text-center">
                    <FiPackage size={35} className="mx-auto text-[#718B50]" />
                    <p className="mt-5 text-sm text-[#687565]">
                      No orders found.
                    </p>
                  </div>
                ) : (
                  <div className="mt-8 space-y-5">
                    {orders.map((order, index) => (
                      <div
                        key={order._id || index}
                        className="rounded-xl border border-[#E3E5D9] p-5"
                      >
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                          <div>
                            <p className="text-xs text-[#687565]">
                              Order Reference
                            </p>

                            <p className="mt-2 break-all text-sm font-semibold text-[#102819]">
                              #{order._id}
                            </p>

                            <p className="mt-2 text-xs text-[#687565]">
                              {order.createdAt
                                ? new Date(order.createdAt).toLocaleDateString()
                                : ""}
                            </p>
                          </div>

                          <div>
                            <p className="font-medium text-[#102819]">
                              ₹
                              {order.totalPrice ||
                                order.totalAmount ||
                                order.total ||
                                0}
                            </p>

                            <span className="mt-2 inline-block rounded-full bg-[#EAEDE1] px-3 py-1 text-[10px] uppercase tracking-widest text-[#718B50]">
                              {order.orderStatus ||
                                order.status ||
                                "Processing"}
                            </span>
                          </div>
                        </div>

                        <Link
                          to="/track-order"
                          className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-[#718B50] hover:text-[#102819]"
                        >
                          Track Order
                          <FiArrowRight />
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Addresses */}
            {activeTab === "addresses" && (
              <div className="rounded-[20px] border border-[#E3E5D9] bg-white p-8">
                <p className="text-[10px] uppercase tracking-[0.25em] text-[#718B50]">
                  Delivery information
                </p>

                <h3 className="mt-3 font-serif text-3xl text-[#102819]">
                  My Addresses
                </h3>

                <div className="py-16 text-center">
                  <FiMapPin size={35} className="mx-auto text-[#718B50]" />

                  <h4 className="mt-5 font-serif text-2xl text-[#102819]">
                    Address management
                  </h4>

                  <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#687565]">
                    Your saved delivery addresses will appear here when
                    address management is connected to your account.
                  </p>
                </div>
              </div>
            )}

            {/* Wishlist */}
            {activeTab === "wishlist" && (
              <div className="rounded-[20px] border border-[#E3E5D9] bg-white p-8">
                <p className="text-[10px] uppercase tracking-[0.25em] text-[#718B50]">
                  Your favourites
                </p>

                <h3 className="mt-3 font-serif text-3xl text-[#102819]">
                  Wishlist
                </h3>

                <div className="py-16 text-center">
                  <FiHeart size={35} className="mx-auto text-[#718B50]" />

                  <h4 className="mt-5 font-serif text-2xl text-[#102819]">
                    Your favourites await
                  </h4>

                  <p className="mt-3 text-sm text-[#687565]">
                    Explore your saved products.
                  </p>

                  <Link
                    to="/wishlist"
                    className="mt-6 inline-flex items-center gap-3 rounded-full bg-[#102819] px-6 py-3 text-xs text-white transition hover:bg-[#718B50]"
                  >
                    View Wishlist
                    <FiArrowRight />
                  </Link>
                </div>
              </div>
            )}

            {/* Profile Edit Placeholder */}
            {activeTab === "profile" && (
              <div className="rounded-[20px] border border-[#E3E5D9] bg-white p-8">
                <p className="text-[10px] uppercase tracking-[0.25em] text-[#718B50]">
                  Account settings
                </p>

                <h3 className="mt-3 font-serif text-3xl text-[#102819]">
                  Profile Information
                </h3>

                <div className="mt-8 space-y-6">
                  <InfoItem label="Full Name" value={displayName} />
                  <InfoItem label="Email Address" value={user?.email} />
                  <InfoItem
                    label="Mobile Number"
                    value={user?.mobilenumber || user?.phone}
                  />
                </div>

                <p className="mt-8 rounded-xl bg-[#EAEDE1] p-4 text-xs leading-6 text-[#687565]">
                  Profile editing can be connected to your backend profile
                  update API.
                </p>
              </div>
            )}

          </main>
        </div>
      </div>
    </section>
  );
};

const InfoItem = ({ label, value }) => (
  <div>
    <p className="text-xs text-[#687565]">{label}</p>
    <p className="mt-2 break-words text-sm font-medium text-[#102819]">
      {value || "Not provided"}
    </p>
  </div>
);

export default MyAccount;

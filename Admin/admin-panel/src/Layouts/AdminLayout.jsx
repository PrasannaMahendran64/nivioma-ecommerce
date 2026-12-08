
import { Outlet, NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Tags,
  TicketPercent,
  Image,
  Star,
  Settings,
  LogOut,
  Leaf,
  Menu,
  X,
  Boxes,
  FileText,
} from "lucide-react";

import { useState } from "react";
import { useAdmin } from "../Context/AdminContext";

const menuItems = [
  { name: "Dashboard", path: "/admin", icon: LayoutDashboard },
  { name: "Products", path: "/admin/products", icon: Package },
  { name: "Categories", path: "/admin/categories", icon: Tags },
  { name: "Orders", path: "/admin/orders", icon: ShoppingCart },
  { name: "Customers", path: "/admin/customers", icon: Users },
  { name: "Reviews", path: "/admin/reviews", icon: Star },
  { name: "Settings", path: "/admin/settings", icon: Settings },
];

const AdminLayout = () => {
  const { admin, logout } = useAdmin();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#f6f6f0]">

      {sidebarOpen && (
        <button
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
        />
      )}

      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-[#173d2b] text-white transition-transform duration-300 lg:translate-x-0 ${
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      }`}>

        <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
  <div className="flex items-center gap-3">
    <img
      src="/Nivioma-logo1.png"
      alt="Nivioma"
      className="h-12 w-auto object-contain"
    />

    <div className="border-l border-white/20 pl-3">
      <p className="text-[10px] font-semibold tracking-[3px] text-green-200">
        ADMIN PANEL
      </p>
      <p className="mt-1 text-[9px] tracking-wider text-white/40">
        MANAGEMENT DASHBOARD
      </p>
    </div>
  </div>

  <button
    className="text-white transition hover:text-green-300 lg:hidden"
    onClick={() => setSidebarOpen(false)}
  >
    <X size={22} />
  </button>
</div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-6">
          {menuItems.map((item) => {
            const Icon = item.icon;

            const isAllowed =
              admin?.role === "superadmin" ||
              admin?.permissions?.includes("all") ||
              admin?.permissions?.includes(item.path.split("/").pop()) ||
              item.path === "/admin";

            if (!isAllowed) return null;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/admin"}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
                    isActive
                      ? "bg-[#e7eddf] font-semibold text-[#173d2b]"
                      : "text-green-100 hover:bg-white/10"
                  }`
                }
              >
                <Icon size={19} />
                {item.name}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4">
          <div className="mb-3 px-2">
            <p className="font-medium">{admin?.name}</p>
            <p className="text-xs capitalize text-green-200">
              {admin?.role}
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-green-100 hover:bg-red-500/20 hover:text-white"
          >
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>

      <div className="min-h-screen lg:pl-64">
        <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-gray-200 bg-white/90 px-5 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={24} />
            </button>

            <div>
              <h2 className="font-semibold text-[#173d2b]">
                Nivioma Administration
              </h2>
              <p className="text-xs text-gray-500">
                Manage your skincare store
              </p>
            </div>
          </div>

          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#173d2b] font-semibold text-white">
            {admin?.name?.charAt(0)?.toUpperCase() || "A"}
          </div>
        </header>

        <main className="p-5 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
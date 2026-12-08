
import api from "./AdminApi";

export const getDashboardStats = () =>
  api.get("/admin/dashboard/stats");

export const getSalesAnalytics = (period = "7d") =>
  api.get(`/admin/dashboard/sales?period=${period}`);

export const getRecentOrders = () =>
  api.get("/admin/dashboard/recent-orders");

export const getTopProducts = () =>
  api.get("/admin/dashboard/top-products");

export const getLowStockProducts = () =>
  api.get("/admin/dashboard/low-stock");


import express from "express";

import {
  getDashboardStats,
  getSalesAnalytics,
  getRecentOrders,
  getTopSellingProducts,
  getLowStockProducts,
} from "../Controllers/dashboardController.js";

import { protectAdmin } from "../Middleware/adminAuth.js";

const router = express.Router();

// All dashboard routes require admin authentication
router.use(protectAdmin);

router.get("/stats", getDashboardStats);

router.get("/sales", getSalesAnalytics);

router.get("/recent-orders", getRecentOrders);

router.get("/top-products", getTopSellingProducts);

router.get("/low-stock", getLowStockProducts);

export default router;

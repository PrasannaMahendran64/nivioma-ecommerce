
import express from "express";

import {
  createReview,
  getProductReviews,
  getAllReviewsAdmin,
  updateReviewStatus,
  deleteReview,
} from "../Controllers/reviewController.js";

import AuthMiddleware from "../Middleware/auth.js";
import { protectAdmin } from "../Middleware/adminAuth.js";

const router = express.Router();

// Customer: Submit a review
router.post("/", AuthMiddleware, createReview);

// Public: Get approved reviews for a product
router.get("/product/:productId", getProductReviews);

// Admin: Get all reviews
router.get("/admin", protectAdmin, getAllReviewsAdmin);

// Admin: Approve or reject review
router.put("/admin/:reviewId/status", protectAdmin, updateReviewStatus);

// Admin: Delete review
router.delete("/admin/:reviewId", protectAdmin, deleteReview);

export default router;

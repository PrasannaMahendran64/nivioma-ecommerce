
import mongoose from "mongoose";

import Review from "../Models/reviewModel.js";
import Product from "../Models/productModel.js";

// Helper: support common user ID formats from AuthMiddleware
const getAuthenticatedUserId = (req) =>
  req.user?._id || req.user?.id || req.user?.userId;

// CUSTOMER: SUBMIT REVIEW
export const createReview = async (req, res) => {
  try {
    const userId = getAuthenticatedUserId(req);
    const { productId, rating, title, comment } = req.body;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const numericRating = Number(rating);

    if (
      !Number.isInteger(numericRating) ||
      numericRating < 1 ||
      numericRating > 5
    ) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5",
      });
    }

    if (!comment || !comment.trim()) {
      return res.status(400).json({
        success: false,
        message: "Review comment is required",
      });
    }

    const product = await Product.findById(productId);

    if (!product || !product.isActive) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const existingReview = await Review.findOne({
      user: userId,
      product: productId,
    });

    if (existingReview) {
      return res.status(409).json({
        success: false,
        message: "You have already reviewed this product",
      });
    }

    const review = await Review.create({
      user: userId,
      product: productId,
      rating: numericRating,
      title: title?.trim() || "",
      comment: comment.trim(),
      status: "pending",
    });

    res.status(201).json({
      success: true,
      message: "Review submitted successfully. Waiting for admin approval.",
      review,
    });
  } catch (error) {
    console.error("Create review error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already reviewed this product",
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to submit review",
    });
  }
};

// PUBLIC: GET APPROVED REVIEWS FOR A PRODUCT
export const getProductReviews = async (req, res) => {
  try {
    const { productId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const reviews = await Review.find({
      product: productId,
      status: "approved",
    })
      .populate("user", "userName")
      .sort({ createdAt: -1 });

    const totalReviews = reviews.length;

    const averageRating =
      totalReviews > 0
        ? Number(
            (
              reviews.reduce((sum, review) => sum + review.rating, 0) /
              totalReviews
            ).toFixed(1)
          )
        : 0;

    res.status(200).json({
      success: true,
      totalReviews,
      averageRating,
      reviews,
    });
  } catch (error) {
    console.error("Get product reviews error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch product reviews",
    });
  }
};

// ADMIN: GET ALL REVIEWS
export const getAllReviewsAdmin = async (req, res) => {
  try {
    const {
      search = "",
      status = "all",
      page = 1,
      limit = 10,
    } = req.query;

    const filter = {};

    if (["pending", "approved", "rejected"].includes(status)) {
      filter.status = status;
    }

    if (search.trim()) {
      const escapedSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      const matchingUsers = await mongoose.model("User").find({
        userName: { $regex: escapedSearch, $options: "i" },
      }).select("_id");

      const matchingProducts = await Product.find({
        name: { $regex: escapedSearch, $options: "i" },
      }).select("_id");

      filter.$or = [
        { title: { $regex: escapedSearch, $options: "i" } },
        { comment: { $regex: escapedSearch, $options: "i" } },
        { user: { $in: matchingUsers.map((user) => user._id) } },
        { product: { $in: matchingProducts.map((product) => product._id) } },
      ];
    }

    const currentPage = Math.max(Number(page) || 1, 1);
    const perPage = Math.min(Math.max(Number(limit) || 10, 1), 100);

    const totalReviews = await Review.countDocuments(filter);

    const reviews = await Review.find(filter)
      .populate("user", "userName email")
      .populate("product", "name images")
      .sort({ createdAt: -1 })
      .skip((currentPage - 1) * perPage)
      .limit(perPage);

    res.status(200).json({
      success: true,
      reviews,
      pagination: {
        totalReviews,
        currentPage,
        totalPages: Math.ceil(totalReviews / perPage),
        limit: perPage,
      },
    });
  } catch (error) {
    console.error("Get all reviews error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch reviews",
    });
  }
};

// ADMIN: APPROVE OR REJECT REVIEW
export const updateReviewStatus = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const { status, adminNote = "" } = req.body;

    if (!mongoose.Types.ObjectId.isValid(reviewId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID",
      });
    }

    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be approved or rejected",
      });
    }

    const review = await Review.findByIdAndUpdate(
      reviewId,
      {
        status,
        adminNote: typeof adminNote === "string" ? adminNote.trim() : "",
      },
      { new: true, runValidators: true }
    )
      .populate("user", "userName email")
      .populate("product", "name images");

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    res.status(200).json({
      success: true,
      message: `Review ${status} successfully`,
      review,
    });
  } catch (error) {
    console.error("Update review status error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update review status",
    });
  }
};

// ADMIN: DELETE REVIEW
export const deleteReview = async (req, res) => {
  try {
    const { reviewId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(reviewId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID",
      });
    }

    const review = await Review.findByIdAndDelete(reviewId);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Review deleted successfully",
    });
  } catch (error) {
    console.error("Delete review error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete review",
    });
  }
};

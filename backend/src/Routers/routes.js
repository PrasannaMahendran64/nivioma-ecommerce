
import express from "express";

import {
  register,
  login,
  googleLogin,
  getMe,
} from "../Controllers/userController.js";



import AuthMiddleware from "../Middleware/auth.js";


import upload from "../Middleware/upload.js";


const router = express.Router();
import {
  createCategory,
  getCategories,
  getCategoryBySlug,
  updateCategory,
  deleteCategory,
} from "../Controllers/categoryController.js";

import {
  createProduct,
  getProducts,
  getProductBySlug,
  getProductById,
  updateProduct,
  deleteProduct,
} from "../Controllers/productController.js";

import {
  getWishlist,
  addWishlistProduct,
  removeWishlistProduct,
  clearWishlist,
} from "../Controllers/wishlistController.js";

import {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
} from "../Controllers/cartController.js";

import {
  createCheckout,
  verifyPayment,
  getMyOrders,
  getMyOrderById,
  getAllOrdersAdmin,
  getOrderByIdAdmin,
  updateOrderStatusAdmin,
  updatePaymentStatusAdmin
} from "../Controllers/orderController.js";
import { protectAdmin } from "../Middleware/adminAuth.js";

// Authentication
router.post("/auth/register", register);
router.post("/auth/login", login);
router.post("/auth/google", googleLogin);
router.get("/auth/me", AuthMiddleware, getMe);


// CATEGORIES
router.get("/categories", getCategories);
router.get("/categories/:slug", getCategoryBySlug);
router.post("/categories", protectAdmin, createCategory);
router.put("/categories/:id", protectAdmin, updateCategory);
router.delete("/categories/:id", protectAdmin, deleteCategory);

// PRODUCTS
router.get("/products", getProducts);
router.get("/products/:slug", getProductBySlug);
router.post("/products",protectAdmin,upload.array("images", 5),createProduct);
router.delete("/products/:id", protectAdmin, deleteProduct);
router.put( "/products/:id",protectAdmin,upload.array("images", 5),updateProduct);
router.get( "/products/id/:id",protectAdmin, getProductById);



// WISHLIST

router.get("/wishlist/",AuthMiddleware, getWishlist);
router.post("/wishlist/",AuthMiddleware, addWishlistProduct);
router.delete("/wishlist/:productId",AuthMiddleware, removeWishlistProduct);
router.delete("/wishlist/",AuthMiddleware, clearWishlist);

// CART

router.get("/cart/", AuthMiddleware, getCart);
router.post("/cart/", AuthMiddleware, addToCart);
router.patch("/cart/:productId", AuthMiddleware, updateCartItem);
router.delete("/cart/:productId", AuthMiddleware, removeCartItem);
router.delete("/cart/", AuthMiddleware, clearCart);

// ORDERS 

router.post("/orders/checkout",AuthMiddleware, createCheckout);
router.post("/orders/verify-payment", AuthMiddleware, verifyPayment);
router.get("/orders/my-orders",AuthMiddleware, getMyOrders);
router.get("/orders/:orderId",AuthMiddleware, getMyOrderById);
router.get("/admin/orders", protectAdmin, getAllOrdersAdmin);
router.get("/admin/orders/:orderId", protectAdmin, getOrderByIdAdmin);
router.put( "/admin/orders/:orderId/status",protectAdmin, updateOrderStatusAdmin);
router.put("/admin/orders/:orderId/payment",protectAdmin, updatePaymentStatusAdmin);


export default router;

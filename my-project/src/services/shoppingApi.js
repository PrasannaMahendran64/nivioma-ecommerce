
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

const shoppingApi = axios.create({
  baseURL: API_URL,
});

shoppingApi.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export const getCart = () => shoppingApi.get("/cart");

export const addToCart = (productId, quantity = 1) =>
  shoppingApi.post("/cart", { productId, quantity });

export const updateCart = (productId, quantity) =>
  shoppingApi.patch(`/cart/${productId}`, { quantity });

export const removeCartItem = (productId) =>
  shoppingApi.delete(`/cart/${productId}`);

export const clearCart = () => shoppingApi.delete("/cart");

export const getWishlist = () => shoppingApi.get("/wishlist");

export const addToWishlist = (productId) =>
  shoppingApi.post("/wishlist", { productId });

export const removeWishlistItem = (productId) =>
  shoppingApi.delete(`/wishlist/${productId}`);

export const clearWishlist = () =>
  shoppingApi.delete("/wishlist");

export const createCheckout = (checkoutData) =>
  shoppingApi.post("/orders/checkout", checkoutData);

export const verifyPayment = (paymentData) =>
  shoppingApi.post("/orders/verify-payment", paymentData);



export default shoppingApi;

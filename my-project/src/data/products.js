
import axios from "axios";

import { API_URL } from "../utils/constants";

const productAPI = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Get all products
export const getProducts = async (params = {}) => {
  const response = await productAPI.get("/products", { params });
  return response.data;
};

// Get product by slug
export const getProductBySlug = async (slug) => {
  const response = await productAPI.get(`/products/${slug}`);
  return response.data;
};

export default productAPI;

import axios from "axios";
import { API_URL } from "../utils/constants";

// Get all categories
export const getCategories = async () => {
  const response = await axios.get(`${API_URL}/categories`);
  return response.data;
};

// Get category by slug
export const getCategoryBySlug = async (slug) => {
  const response = await axios.get(
    `${API_URL}/categories/${slug}`
  );

  return response.data;
};
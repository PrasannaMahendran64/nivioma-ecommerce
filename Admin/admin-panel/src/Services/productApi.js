
import api from "./AdminApi";

// Get admin authentication token
const getAdminConfig = () => {
  const token = localStorage.getItem("nivioma_admin_token");

  if (!token) {
    throw new Error("Admin token not found. Please login again.");
  }

  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

// GET PRODUCT BY ID - Admin API
export const getProductById = async (id) => {
  const response = await api.get(
    `/products/id/${id}`,
    getAdminConfig()
  );

  return response.data;
};

// GET ALL PRODUCTS - Public API
export const getProducts = async (params = {}) => {
  const response = await api.get("/products", {
    params,
  });

  return response.data;
};

// GET CATEGORIES - Public API
export const getCategories = async () => {
  const response = await api.get("/categories");

  return (response.data.data || []).filter(
    (category) => category.isActive
  );
};

// CREATE PRODUCT - Admin API
export const createProduct = async (formData) => {
  const response = await api.post(
    "/products",
    formData,
    {
      ...getAdminConfig(),
      headers: {
        ...getAdminConfig().headers,
        "Content-Type": undefined,
      },
    }
  );

  return response.data;
};

// UPDATE PRODUCT - Admin API
export const updateProduct = async (id, formData) => {
  const response = await api.put(
    `/products/${id}`,
    formData,
    {
      ...getAdminConfig(),
      headers: {
        ...getAdminConfig().headers,
        "Content-Type": undefined,
      },
    }
  );

  return response.data;
};

// DELETE PRODUCT - Admin API
export const deleteProduct = async (id) => {
  const response = await api.delete(
    `/products/${id}`,
    getAdminConfig()
  );

  return response.data;
};

// CREATE CATEGORY
export const createCategory = async (data) => {
  const config = getAdminConfig();

  const response = await api.post(
    "/categories",
    data,
    config
  );

  return response.data;
};

// UPDATE CATEGORY
export const updateCategory = async (id, data) => {
  const config = getAdminConfig();

  const response = await api.put(
    `/categories/${id}`,
    data,
    config
  );

  return response.data;
};

// DELETE CATEGORY
export const deleteCategory = async (id) => {
  const config = getAdminConfig();

  const response = await api.delete(
    `/categories/${id}`,
    config
  );

  return response.data;
};
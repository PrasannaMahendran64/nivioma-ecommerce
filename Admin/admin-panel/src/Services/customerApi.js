
import api from "./adminapi";

// Get all customers
export const getAllCustomers = async (params = {}) => {
  const response = await api.get("/admin/customers", {
    params,
  });

  return response.data;
};

// Get customer details and order history
export const getCustomerById = async (customerId) => {
  const response = await api.get(
    `/admin/customers/${customerId}`
  );

  return response.data;
};

// Activate / Deactivate customer
export const updateCustomerStatus = async (
  customerId,
  isActive
) => {
  const response = await api.put(
    `/admin/customers/${customerId}/status`,
    { isActive }
  );

  return response.data;
};

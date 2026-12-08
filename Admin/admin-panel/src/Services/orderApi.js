
import api from "./AdminApi";

// GET ALL ORDERS
export const getAllOrders = async () => {
  const response = await api.get("/admin/orders");
  return response.data;
};

// GET SINGLE ORDER
export const getOrderById = async (orderId) => {
  const response = await api.get(`/admin/orders/${orderId}`);
  return response.data;
};

// UPDATE ORDER STATUS
export const updateOrderStatus = async (orderId, orderStatus) => {
  const response = await api.put(
    `/admin/orders/${orderId}/status`,
    { orderStatus }
  );
  return response.data;
};

// UPDATE PAYMENT STATUS
export const updatePaymentStatus = async (orderId, paymentStatus) => {
  const response = await api.put(
    `/admin/orders/${orderId}/payment`,
    { paymentStatus }
  );
  return response.data;
};

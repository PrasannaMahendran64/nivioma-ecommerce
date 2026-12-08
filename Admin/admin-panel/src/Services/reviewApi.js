
import api from "./AdminApi";

// Get all reviews
export const getAllReviews = async (params = {}) => {
  const response = await api.get("/reviews/admin", {
    params,
  });

  return response.data;
};

// Approve or reject review
export const updateReviewStatus = async (
  reviewId,
  status,
  adminNote = ""
) => {
  const response = await api.put(
    `/reviews/admin/${reviewId}/status`,
    { status, adminNote }
  );

  return response.data;
};

// Delete review
export const deleteReview = async (reviewId) => {
  const response = await api.delete(
    `/reviews/admin/${reviewId}`
  );

  return response.data;
};

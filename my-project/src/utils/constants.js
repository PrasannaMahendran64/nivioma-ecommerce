// Centralized API and Backend URLs
export const API_URL = import.meta.env.VITE_API_URL || "https://nivioma-backend.vercel.app/api";

// In production, product images are served directly from the frontend CDN (public/uploads)
export const BACKEND_URL = import.meta.env.VITE_IMAGE_BASE_URL !== undefined
  ? import.meta.env.VITE_IMAGE_BASE_URL
  : "";

// Helper for image URLs
export const getImageUrl = (imagePath) => {
  if (!imagePath) return "/products/placeholder.png";
  if (imagePath.startsWith("http://") || imagePath.startsWith("https://")) {
    return imagePath;
  }
  const cleanPath = imagePath.startsWith("/") ? imagePath : `/${imagePath}`;
  return `${BACKEND_URL}${cleanPath}`;
};

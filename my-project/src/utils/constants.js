// Centralized API and Backend URLs
export const BACKEND_URL = (import.meta.env.VITE_API_URL || "https://nivioma-backend.vercel.app/api").replace(/\/api\/?$/, "");
export const API_URL = import.meta.env.VITE_API_URL || "https://nivioma-backend.vercel.app/api";

// Helper for image URLs
export const getImageUrl = (imagePath) => {
  if (!imagePath) return "";
  if (imagePath.startsWith("http://") || imagePath.startsWith("https://")) {
    return imagePath;
  }
  const cleanPath = imagePath.startsWith("/") ? imagePath : `/${imagePath}`;
  return `${BACKEND_URL}${cleanPath}`;
};

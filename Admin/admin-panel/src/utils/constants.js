// Centralized API and image base URLs for the Admin Panel
export const API_URL = (
  import.meta.env.VITE_API_URL || "https://nivioma-backend.vercel.app/api"
).trim();

const isLocalApi =
  API_URL.includes("localhost") || API_URL.includes("127.0.0.1");

// In production, committed product images are served from the storefront CDN;
// locally they are served by the Express backend.
export const IMAGE_BASE_URL = (
  import.meta.env.VITE_IMAGE_BASE_URL !== undefined
    ? import.meta.env.VITE_IMAGE_BASE_URL
    : isLocalApi
      ? API_URL.replace(/\/api\/?$/, "")
      : "https://nivioma-ecommerce.vercel.app"
).replace(/\/+$/, "");

export const getImageUrl = (image) => {
  if (!image) return "/placeholder.png";

  if (typeof image === "object") {
    image = image.url || image.path || image.filename || "";
  }

  if (typeof image !== "string" || !image.trim()) {
    return "/placeholder.png";
  }

  const trimmed = image.trim();
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  const cleanPath = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return `${IMAGE_BASE_URL}${cleanPath}`;
};

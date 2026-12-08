
import api from "./adminapi";

// Get settings
export const getSettings = async () => {
  const response = await api.get("/admin/settings");
  return response.data;
};

// Update settings
export const updateSettings = async (settingsData) => {
  const response = await api.put(
    "/admin/settings",
    settingsData
  );

  return response.data;
};

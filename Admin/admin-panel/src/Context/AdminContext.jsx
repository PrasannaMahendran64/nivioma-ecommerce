
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import api from "../Services/adminapi";

const AdminContext = createContext(null);

export const AdminProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = () => {
    localStorage.removeItem("nivioma_admin_token");
    setAdmin(null);
  };

 const login = async (email, password) => {
  const response = await api.post("/admin/login", {
    email,
    password,
  });

  console.log("Admin login response:", {
    keys: Object.keys(response.data || {}),
    success: response.data?.success,
    hasToken: Boolean(response.data?.token),
  });

  const { token, admin } = response.data;

  if (!token) {
    throw new Error("Admin login response does not contain a token.");
  }

  localStorage.setItem("nivioma_admin_token", token);
  setAdmin(admin);

  return admin;
};
  useEffect(() => {
    const loadAdmin = async () => {
      const token = localStorage.getItem("nivioma_admin_token");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await api.get("/admin/me");
        setAdmin(response.data.admin);
      } catch (error) {
        localStorage.removeItem("nivioma_admin_token");
        setAdmin(null);
      } finally {
        setLoading(false);
      }
    };

    loadAdmin();
  }, []);

  return (
    <AdminContext.Provider
      value={{ admin, loading, login, logout }}
    >
      {children}
    </AdminContext.Provider>
  );
};

export const useAdmin = () => {
  const context = useContext(AdminContext);

  if (!context) {
    throw new Error("useAdmin must be inside AdminProvider");
  }

  return context;
};
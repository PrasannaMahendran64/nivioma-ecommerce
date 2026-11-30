import axios from "axios";

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:4000/api"}/auth`;

const AuthService = {
  async signup(data) {
    const response = await axios.post(`${API_URL}/register`, data);
    return response.data;
  },

  async login(data) {
    const response = await axios.post(`${API_URL}/login`, data);
    return response.data;
  },

  async googleLogin(credential) {
    const response = await axios.post(`${API_URL}/google`, {
      credential,
    });

    return response.data;
  },


  async getMe(token) {
    const response = await axios.get(`${API_URL}/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;
  },
};

export default AuthService;
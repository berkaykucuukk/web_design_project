import axios from "axios";
import { auth } from "../firebase";

// Connect to Spring Boot backend
const api = axios.create({
  baseURL: "http://localhost:8080/api",
});

// Add Firebase JWT token to every request
api.interceptors.request.use(
  async (config) => {
    const user = auth.currentUser;
    if (user) {
      const token = await user.getIdToken();
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
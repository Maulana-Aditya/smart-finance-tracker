import axios from "axios";

// Konfigurasi axios instance
const api = axios.create({
  baseURL: "http://localhost:8003/api/finance", // ganti jika base URL FastAPI kamu beda
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor untuk menambahkan token JWT otomatis
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;

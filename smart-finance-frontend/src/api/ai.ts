// src/api/ai.ts
import axios from "axios";

const aiApi = axios.create({
  baseURL: "http://localhost:8004/api/ai", // ganti sesuai base URL FastAPI AI-mu
  headers: {
    "Content-Type": "application/json",
  },
});

// ambil insight dari AI service
export const getAIInsights = async (token: string) => {
  return await aiApi.get("/insight", {
    headers: { Authorization: `Bearer ${token}` },
  });
};

// contoh endpoint lain misal prediksi atau rekomendasi
export const getAIFinancialPrediction = async (token: string) => {
  return await aiApi.get("/predict", {
    headers: { Authorization: `Bearer ${token}` },
  });
};

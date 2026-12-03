import axios from "axios";
import { getToken } from "../utils/auth";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:5000",
  timeout: 30000,
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export async function predictFruit(image) {
  const formData = new FormData();
  formData.append("image", image);
  const response = await api.post("/predict", formData);
  return response.data;
}

export default api;

import axios from "axios";

export const api = axios.create({
  baseURL: "http://127.0.0.1:5002/api",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("mini-crm-token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

import axios from "axios";
import router from "@/router";
import type { Pinia } from "pinia";
import { useAuthStore } from "@/stores/auth";

let pinia: Pinia;

export function setupApi(piniaInstance: Pinia) {
  pinia = piniaInstance;
}

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000/api",
});

api.interceptors.request.use((config) => {
  const auth = useAuthStore(pinia) 
  if (auth.token) {
    config.headers.Authorization = `Bearer ${auth.token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err.response?.status

    const auth = useAuthStore(pinia)

    if (status === 401) {
      auth.logout()
      router.push("/login")
    }

    if (status === 403) {
      console.log("Forbidden")
    }

    return Promise.reject(err)
  }
)

export default api;
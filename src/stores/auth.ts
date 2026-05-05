import { defineStore } from "pinia";
import { ref, computed } from "vue";
import type { User } from "@/types";
import api from "@/composables/useApi";

export const useAuthStore = defineStore("auth", () => {
  const token = ref<string | null>(localStorage.getItem("token"));
  const user = ref<User | null>(
    JSON.parse(localStorage.getItem("user") || "null"),
  );

  const isLoggedIn = computed(() => !!token.value);

  async function login(email: string, password: string) {
    const { data } = await api.post("/auth/login", { email, password });
    token.value = data.token;
    user.value = data.user;
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
  }

  async function register(email: string, password: string, name: string) {
    await api.post("/auth/register", { email, password, name });
  }

  function logout() {
    token.value = null;
    user.value = null;

    localStorage.removeItem("token");
    localStorage.removeItem("user");
  }

  return { token, user, isLoggedIn, login, register, logout };
});

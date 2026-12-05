import api from "./api.js";

export const authService = {
  login: (credentials) => api.post("/auth/login", credentials).then((res) => res.data),
  register: (data) => api.post("/auth/register", data).then((res) => res.data),
  me: () => api.get("/auth/me").then((res) => res.data),
};

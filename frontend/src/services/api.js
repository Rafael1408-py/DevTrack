import axios from "axios";

export const TOKEN_KEY = "devtrack.token";
export const UNAUTHORIZED_EVENT = "devtrack:unauthorized";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  headers: { "Content-Type": "application/json" },
});

// Anexa o JWT em todas as requisições.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Token expirado/inválido em rota protegida: avisa a aplicação para deslogar.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthRoute = error.config?.url?.startsWith("/auth/login") || error.config?.url?.startsWith("/auth/register");
    if (error.response?.status === 401 && !isAuthRoute) {
      localStorage.removeItem(TOKEN_KEY);
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    }
    return Promise.reject(error);
  }
);

/** Extrai uma mensagem amigável de um erro do Axios. */
export function getErrorMessage(error, fallback = "Não foi possível concluir a operação. Tente novamente.") {
  const data = error?.response?.data;
  if (data?.fieldErrors) {
    return Object.values(data.fieldErrors).join(" ");
  }
  if (data?.message) {
    return data.message;
  }
  if (!error?.response) {
    return "Não foi possível conectar ao servidor.";
  }
  return fallback;
}

export default api;

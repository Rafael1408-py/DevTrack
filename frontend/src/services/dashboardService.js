import api from "./api.js";

export const dashboardService = {
  get: () => api.get("/dashboard").then((res) => res.data),
};

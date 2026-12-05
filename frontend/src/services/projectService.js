import api from "./api.js";

export const projectService = {
  list: (params) => api.get("/projects", { params }).then((res) => res.data),
  get: (id) => api.get(`/projects/${id}`).then((res) => res.data),
  create: (data) => api.post("/projects", data).then((res) => res.data),
  update: (id, data) => api.put(`/projects/${id}`, data).then((res) => res.data),
  remove: (id) => api.delete(`/projects/${id}`),
};

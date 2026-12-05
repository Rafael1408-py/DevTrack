import api from "./api.js";

/** Remove filtros vazios para não enviar "?status=&priority=" à API. */
function clean(params) {
  return Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== "" && value !== null && value !== undefined)
  );
}

export const taskService = {
  list: (params) => api.get("/tasks", { params: clean(params) }).then((res) => res.data),
  create: (data) => api.post("/tasks", data).then((res) => res.data),
  update: (id, data) => api.put(`/tasks/${id}`, data).then((res) => res.data),
  updateStatus: (id, status) => api.patch(`/tasks/${id}/status`, { status }).then((res) => res.data),
  remove: (id) => api.delete(`/tasks/${id}`),
};

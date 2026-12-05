import { useState } from "react";
import { taskService } from "../services/taskService.js";
import { getErrorMessage } from "../services/api.js";
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from "../utils/format.js";

export default function TaskForm({ task, projects, defaultProjectId, onSaved, onCancel }) {
  const [form, setForm] = useState({
    projectId: task?.projectId ?? defaultProjectId ?? projects[0]?.id ?? "",
    title: task?.title ?? "",
    description: task?.description ?? "",
    priority: task?.priority ?? "MEDIA",
    status: task?.status ?? "PENDENTE",
    dueDate: task?.dueDate ?? "",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function handleChange(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSaving(true);

    const payload = {
      ...form,
      projectId: Number(form.projectId),
      dueDate: form.dueDate || null,
    };

    try {
      if (task) {
        await taskService.update(task.id, payload);
      } else {
        await taskService.create(payload);
      }
      onSaved();
    } catch (err) {
      setError(getErrorMessage(err, "Não foi possível salvar a tarefa."));
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="form">
      {error && <div className="alert alert-error" role="alert">{error}</div>}

      <label className="field">
        <span>Projeto *</span>
        <select name="projectId" value={form.projectId} onChange={handleChange} required>
          {projects.map((project) => (
            <option key={project.id} value={project.id}>
              {project.name}
            </option>
          ))}
        </select>
      </label>

      <label className="field">
        <span>Título *</span>
        <input name="title" value={form.title} onChange={handleChange} maxLength={150} required autoFocus />
      </label>

      <label className="field">
        <span>Descrição</span>
        <textarea name="description" value={form.description} onChange={handleChange} maxLength={2000} rows={3} />
      </label>

      <div className="form-row">
        <label className="field">
          <span>Prioridade *</span>
          <select name="priority" value={form.priority} onChange={handleChange}>
            {PRIORITY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Status</span>
          <select name="status" value={form.status} onChange={handleChange}>
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Prazo</span>
          <input type="date" name="dueDate" value={form.dueDate} onChange={handleChange} />
        </label>
      </div>

      <div className="form-actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={saving}>
          Cancelar
        </button>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? "Salvando..." : "Salvar"}
        </button>
      </div>
    </form>
  );
}

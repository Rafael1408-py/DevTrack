import { useState } from "react";
import { projectService } from "../services/projectService.js";
import { getErrorMessage } from "../services/api.js";

const EMPTY_FORM = { name: "", description: "" };

export default function ProjectForm({ project, onSaved, onCancel }) {
  const [form, setForm] = useState(
    project ? { name: project.name, description: project.description ?? "" } : EMPTY_FORM
  );
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function handleChange(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      if (project) {
        await projectService.update(project.id, form);
      } else {
        await projectService.create(form);
      }
      onSaved();
    } catch (err) {
      setError(getErrorMessage(err, "Não foi possível salvar o projeto."));
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="form">
      {error && <div className="alert alert-error" role="alert">{error}</div>}

      <label className="field">
        <span>Nome *</span>
        <input name="name" value={form.name} onChange={handleChange} maxLength={120} required autoFocus />
      </label>

      <label className="field">
        <span>Descrição</span>
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          maxLength={1000}
          rows={4}
          placeholder="Do que se trata este projeto?"
        />
      </label>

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

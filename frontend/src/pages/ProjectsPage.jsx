import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { projectService } from "../services/projectService.js";
import { getErrorMessage } from "../services/api.js";
import { useToast } from "../context/ToastContext.jsx";
import useDebounce from "../hooks/useDebounce.js";
import Icon from "../components/Icon.jsx";
import Modal from "../components/Modal.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import ProjectForm from "../components/ProjectForm.jsx";
import Pagination from "../components/Pagination.jsx";
import ProgressBar from "../components/ProgressBar.jsx";
import { percentage } from "../utils/format.js";

export default function ProjectsPage() {
  const toast = useToast();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search);
  const [pageNumber, setPageNumber] = useState(0);
  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null); // null | "new" | projeto
  const [deleting, setDeleting] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setPage(await projectService.list({ search: debouncedSearch, page: pageNumber, size: 9 }));
    } catch (err) {
      setError(getErrorMessage(err, "Não foi possível carregar os projetos."));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, pageNumber]);

  useEffect(() => {
    load();
  }, [load]);

  // Nova busca volta para a primeira página.
  useEffect(() => {
    setPageNumber(0);
  }, [debouncedSearch]);

  function handleSaved() {
    toast.success(editing === "new" ? "Projeto criado" : "Projeto atualizado");
    setEditing(null);
    load();
  }

  async function handleDelete() {
    try {
      await projectService.remove(deleting.id);
      toast.success(`Projeto "${deleting.name}" excluído`);
      setDeleting(null);
      if (page.content.length === 1 && pageNumber > 0) {
        setPageNumber(pageNumber - 1);
      } else {
        load();
      }
    } catch (err) {
      toast.error(getErrorMessage(err, "Não foi possível excluir o projeto."));
      setDeleting(null);
    }
  }

  return (
    <>
      <header className="page-header">
        <div>
          <span className="eyebrow">Organização</span>
          <h1>Projetos</h1>
          <p className="muted">Agrupe suas tarefas por projeto.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setEditing("new")}>
          <Icon name="plus" size={18} /> Novo projeto
        </button>
      </header>

      <div className="toolbar">
        <div className="search-box">
          <Icon name="search" size={18} />
          <input
            type="search"
            placeholder="Buscar projeto pelo nome..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Buscar projeto"
          />
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading && !page ? (
        <div className="cards-grid" aria-busy="true">
          {[0, 1, 2].map((item) => (
            <div key={item} className="skeleton" style={{ height: 250 }} />
          ))}
        </div>
      ) : page && page.content.length === 0 ? (
        <div className="empty-state">
          <h3>{debouncedSearch ? "Nenhum projeto encontrado" : "Nenhum projeto ainda"}</h3>
          <p className="muted">
            {debouncedSearch ? "Tente outro termo de busca." : "Crie seu primeiro projeto para começar a adicionar tarefas."}
          </p>
          {!debouncedSearch && (
            <button type="button" className="btn btn-primary" onClick={() => setEditing("new")}>
              <Icon name="plus" size={18} /> Novo projeto
            </button>
          )}
        </div>
      ) : (
        <div className={`cards-grid${loading ? " is-loading" : ""}`}>
          {page?.content.map((project) => {
            const pct = percentage(project.completedTasks, project.totalTasks);
            return (
              <article key={project.id} className={`panel project-card hover-lift tint-${project.id % 3}`}>
                <div className="project-card-head">
                  <span className="proj-badge" aria-hidden="true">
                    {project.name.charAt(0).toUpperCase()}
                  </span>
                  <div className="row-actions">
                    <button type="button" className="icon-btn" onClick={() => setEditing(project)} aria-label={`Editar ${project.name}`}>
                      <Icon name="edit" size={18} />
                    </button>
                    <button type="button" className="icon-btn danger" onClick={() => setDeleting(project)} aria-label={`Excluir ${project.name}`}>
                      <Icon name="trash" size={18} />
                    </button>
                  </div>
                </div>

                <div>
                  <span className="mono">PRJ-{String(project.id).padStart(3, "0")}</span>
                  <h3>
                    <Link to={`/projects/${project.id}`}>{project.name}</Link>
                  </h3>
                </div>

                <p className="project-desc">{project.description || "Sem descrição."}</p>

                <div>
                  <div className="bars-row">
                    <span className="muted">
                      {project.completedTasks} de {project.totalTasks} concluídas
                    </span>
                    <strong>{pct}%</strong>
                  </div>
                  <ProgressBar value={pct} label={`Progresso de ${project.name}`} />
                </div>

                <span className="card-cta">
                  Abrir projeto <Icon name="arrowRight" size={16} />
                </span>
              </article>
            );
          })}
        </div>
      )}

      <Pagination page={page} onChange={setPageNumber} />

      {editing && (
        <Modal title={editing === "new" ? "Novo projeto" : "Editar projeto"} onClose={() => setEditing(null)}>
          <ProjectForm project={editing === "new" ? null : editing} onSaved={handleSaved} onCancel={() => setEditing(null)} />
        </Modal>
      )}

      {deleting && (
        <ConfirmDialog
          title="Excluir projeto"
          message={`Tem certeza que deseja excluir "${deleting.name}"? Todas as ${deleting.totalTasks} tarefas deste projeto também serão removidas.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
    </>
  );
}

import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { taskService } from "../services/taskService.js";
import { projectService } from "../services/projectService.js";
import { getErrorMessage } from "../services/api.js";
import { useToast } from "../context/ToastContext.jsx";
import useDebounce from "../hooks/useDebounce.js";
import usePersistentState from "../hooks/usePersistentState.js";
import Icon from "../components/Icon.jsx";
import Modal from "../components/Modal.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import Pagination from "../components/Pagination.jsx";
import TaskForm from "../components/TaskForm.jsx";
import TaskItem from "../components/TaskItem.jsx";
import TaskBoard from "../components/TaskBoard.jsx";
import ViewToggle from "../components/ViewToggle.jsx";
import {
  PRIORITY_OPTIONS,
  STATUS_LABEL,
  STATUS_OPTIONS,
  addDays,
  computeOverdue,
  toISODate,
} from "../utils/format.js";

const DUE_OPTIONS = [
  { value: "", label: "Qualquer prazo" },
  { value: "overdue", label: "Atrasadas" },
  { value: "today", label: "Vencem hoje" },
  { value: "week", label: "Próximos 7 dias" },
];

const SORT_OPTIONS = [
  { value: "createdAt,desc", label: "Mais recentes" },
  { value: "dueDate,asc", label: "Prazo mais próximo" },
  { value: "title,asc", label: "Título (A-Z)" },
];

const BOARD_LIMIT = 100; // máximo aceito pela API

/** Traduz o filtro de prazo da tela para os parâmetros da API. */
function dueParams(preset) {
  const today = new Date();
  switch (preset) {
    case "overdue":
      return { overdue: true };
    case "today":
      return { dueFrom: toISODate(today), dueTo: toISODate(today) };
    case "week":
      return { dueFrom: toISODate(today), dueTo: toISODate(addDays(today, 7)) };
    default:
      return {};
  }
}

export default function TasksPage() {
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const projectId = searchParams.get("projectId") ?? "";

  // O dashboard abre esta página já filtrada (?status=...&due=...).
  const [status, setStatus] = useState(() => searchParams.get("status") ?? "");
  const [due, setDue] = useState(() => searchParams.get("due") ?? "");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search);
  const [priority, setPriority] = useState("");
  const [sort, setSort] = useState("createdAt,desc");
  const [pageNumber, setPageNumber] = useState(0);
  const [view, setView] = usePersistentState("devtrack.taskView", "list");
  const isBoard = view === "board";

  const [projects, setProjects] = useState([]);
  const [projectsLoaded, setProjectsLoaded] = useState(false);
  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null); // null | "new" | tarefa
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    projectService
      .list({ size: 100, sort: "name,asc" })
      .then((result) => setProjects(result.content))
      .catch((err) => setError(getErrorMessage(err, "Não foi possível carregar os projetos.")))
      .finally(() => setProjectsLoaded(true));
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setPage(
        await taskService.list({
          projectId,
          status,
          priority,
          search: debouncedSearch,
          sort: isBoard ? "dueDate,asc" : sort,
          page: isBoard ? 0 : pageNumber,
          size: isBoard ? BOARD_LIMIT : 10,
          ...dueParams(due),
        })
      );
    } catch (err) {
      setError(getErrorMessage(err, "Não foi possível carregar as tarefas."));
    } finally {
      setLoading(false);
    }
  }, [projectId, status, priority, debouncedSearch, due, sort, pageNumber, isBoard]);

  useEffect(() => {
    load();
  }, [load]);

  // Qualquer mudança de filtro volta para a primeira página.
  useEffect(() => {
    setPageNumber(0);
  }, [projectId, status, priority, debouncedSearch, due, sort]);

  function handleProjectFilter(value) {
    setSearchParams(value ? { projectId: value } : {});
  }

  function clearFilters() {
    setSearch("");
    setStatus("");
    setPriority("");
    setDue("");
    setSort("createdAt,desc");
    setSearchParams({});
  }

  function handleSaved() {
    toast.success(editing === "new" ? "Tarefa criada" : "Tarefa atualizada");
    setEditing(null);
    load();
  }

  /** Atualização otimista: a tela muda na hora e volta atrás se a API recusar. */
  async function handleMove(task, newStatus) {
    const previous = page;
    setPage((current) => ({
      ...current,
      content: current.content.map((item) =>
        item.id === task.id
          ? { ...item, status: newStatus, overdue: computeOverdue(item.dueDate, newStatus) }
          : item
      ),
    }));

    try {
      await taskService.updateStatus(task.id, newStatus);
      toast.success(`"${task.title}" → ${STATUS_LABEL[newStatus]}`);
      if (!isBoard) load(); // na lista, o item pode sair do filtro atual
    } catch (err) {
      setPage(previous);
      toast.error(getErrorMessage(err, "Não foi possível alterar o status."));
    }
  }

  async function handleDelete() {
    try {
      await taskService.remove(deleting.id);
      toast.success("Tarefa excluída");
      setDeleting(null);
      if (!isBoard && page.content.length === 1 && pageNumber > 0) {
        setPageNumber(pageNumber - 1);
      } else {
        load();
      }
    } catch (err) {
      toast.error(getErrorMessage(err, "Não foi possível excluir a tarefa."));
      setDeleting(null);
    }
  }

  const hasFilters = Boolean(search || status || priority || due || projectId);
  const noProjects = projectsLoaded && projects.length === 0;

  return (
    <>
      <header className="page-header">
        <div>
          <span className="eyebrow">Execução</span>
          <h1>Tarefas</h1>
          <p className="muted">Filtre, pesquise e arraste para mudar o andamento.</p>
        </div>
        <div className="header-actions">
          <ViewToggle value={view} onChange={setView} />
          <button type="button" className="btn btn-primary" onClick={() => setEditing("new")} disabled={noProjects}>
            <Icon name="plus" size={18} /> Nova tarefa
          </button>
        </div>
      </header>

      {noProjects && (
        <div className="alert alert-info">
          Você precisa de pelo menos um projeto para criar tarefas. <Link to="/projects">Criar projeto</Link>
        </div>
      )}

      <section className="filters">
        <div className="search-box">
          <Icon name="search" size={18} />
          <input
            type="search"
            placeholder="Pesquisar tarefa pelo título..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Pesquisar tarefa pelo título"
          />
        </div>

        <div className="chips" role="group" aria-label="Filtrar por status">
          <button type="button" className={`chip${status === "" ? " on" : ""}`} onClick={() => setStatus("")}>
            Todas
          </button>
          {STATUS_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              className={`chip${status === option.value ? " on" : ""}`}
              onClick={() => setStatus(status === option.value ? "" : option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>

        <div className="filter-row">
          <select value={projectId} onChange={(event) => handleProjectFilter(event.target.value)} aria-label="Projeto">
            <option value="">Todos os projetos</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>

          <select value={priority} onChange={(event) => setPriority(event.target.value)} aria-label="Prioridade">
            <option value="">Todas as prioridades</option>
            {PRIORITY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <select value={due} onChange={(event) => setDue(event.target.value)} aria-label="Prazo">
            {DUE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          {!isBoard && (
            <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Ordenação">
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          )}

          {hasFilters && (
            <button type="button" className="link-btn" onClick={clearFilters}>
              Limpar filtros
            </button>
          )}
        </div>
      </section>

      {error && <div className="alert alert-error">{error}</div>}

      {loading && !page ? (
        <div className="task-list" aria-busy="true">
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className="skeleton" style={{ height: 82 }} />
          ))}
        </div>
      ) : page && page.content.length === 0 && !isBoard ? (
        <div className="empty-state">
          <h3>{hasFilters ? "Nenhuma tarefa encontrada" : "Nenhuma tarefa ainda"}</h3>
          <p className="muted">{hasFilters ? "Ajuste os filtros para ver mais resultados." : "Crie sua primeira tarefa para começar."}</p>
        </div>
      ) : isBoard ? (
        <div className={loading ? "is-loading" : ""}>
          <TaskBoard tasks={page?.content ?? []} onMove={handleMove} onEdit={setEditing} onDelete={setDeleting} />
          {page && page.totalElements > BOARD_LIMIT && (
            <p className="muted" style={{ marginTop: 14 }}>
              Mostrando as {BOARD_LIMIT} primeiras de {page.totalElements} tarefas. Use os filtros para refinar.
            </p>
          )}
        </div>
      ) : (
        <ul className={`task-list${loading ? " is-loading" : ""}`}>
          {page?.content.map((task) => (
            <TaskItem key={task.id} task={task} onStatusChange={handleMove} onEdit={setEditing} onDelete={setDeleting} />
          ))}
        </ul>
      )}

      {!isBoard && <Pagination page={page} onChange={setPageNumber} />}

      {editing && (
        <Modal title={editing === "new" ? "Nova tarefa" : "Editar tarefa"} onClose={() => setEditing(null)}>
          <TaskForm
            task={editing === "new" ? null : editing}
            projects={projects}
            defaultProjectId={projectId ? Number(projectId) : undefined}
            onSaved={handleSaved}
            onCancel={() => setEditing(null)}
          />
        </Modal>
      )}

      {deleting && (
        <ConfirmDialog
          title="Excluir tarefa"
          message={`Tem certeza que deseja excluir "${deleting.title}"? Esta ação não pode ser desfeita.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
    </>
  );
}

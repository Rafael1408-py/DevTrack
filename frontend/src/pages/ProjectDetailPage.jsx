import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { projectService } from "../services/projectService.js";
import { taskService } from "../services/taskService.js";
import { getErrorMessage } from "../services/api.js";
import { useToast } from "../context/ToastContext.jsx";
import usePersistentState from "../hooks/usePersistentState.js";
import Icon from "../components/Icon.jsx";
import Modal from "../components/Modal.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import ProjectForm from "../components/ProjectForm.jsx";
import TaskForm from "../components/TaskForm.jsx";
import TaskItem from "../components/TaskItem.jsx";
import TaskBoard from "../components/TaskBoard.jsx";
import ViewToggle from "../components/ViewToggle.jsx";
import Pagination from "../components/Pagination.jsx";
import ProgressRing from "../components/ProgressRing.jsx";
import { STATUS_LABEL, STATUS_OPTIONS, computeOverdue, formatDate, percentage } from "../utils/format.js";

export default function ProjectDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [view, setView] = usePersistentState("devtrack.taskView", "list");
  const isBoard = view === "board";

  const [project, setProject] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [status, setStatus] = useState("");
  const [pageNumber, setPageNumber] = useState(0);
  const [page, setPage] = useState(null);
  const [error, setError] = useState("");
  const [editingProject, setEditingProject] = useState(false);
  const [deletingProject, setDeletingProject] = useState(false);
  const [editingTask, setEditingTask] = useState(null); // null | "new" | tarefa
  const [deletingTask, setDeletingTask] = useState(null);

  const loadProject = useCallback(async () => {
    try {
      setProject(await projectService.get(id));
    } catch (err) {
      if (err.response?.status === 404) setNotFound(true);
      else setError(getErrorMessage(err, "Não foi possível carregar o projeto."));
    }
  }, [id]);

  const loadTasks = useCallback(async () => {
    try {
      setPage(
        await taskService.list({
          projectId: id,
          status: isBoard ? "" : status,
          page: isBoard ? 0 : pageNumber,
          size: isBoard ? 100 : 10,
          sort: "dueDate,asc",
        })
      );
    } catch (err) {
      setError(getErrorMessage(err, "Não foi possível carregar as tarefas."));
    }
  }, [id, status, pageNumber, isBoard]);

  useEffect(() => {
    loadProject();
  }, [loadProject]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  useEffect(() => {
    setPageNumber(0);
  }, [status]);

  function refresh() {
    loadProject(); // atualiza contadores e progresso
    loadTasks();
  }

  /** Atualização otimista, com reversão se a API falhar. */
  async function handleMove(task, newStatus) {
    const previous = page;
    setPage((current) => ({
      ...current,
      content: current.content.map((item) =>
        item.id === task.id ? { ...item, status: newStatus, overdue: computeOverdue(item.dueDate, newStatus) } : item
      ),
    }));

    try {
      await taskService.updateStatus(task.id, newStatus);
      toast.success(`"${task.title}" → ${STATUS_LABEL[newStatus]}`);
      loadProject();
      if (!isBoard) loadTasks();
    } catch (err) {
      setPage(previous);
      toast.error(getErrorMessage(err, "Não foi possível alterar o status."));
    }
  }

  async function handleDeleteTask() {
    try {
      await taskService.remove(deletingTask.id);
      toast.success("Tarefa excluída");
      setDeletingTask(null);
      if (!isBoard && page.content.length === 1 && pageNumber > 0) setPageNumber(pageNumber - 1);
      else loadTasks();
      loadProject();
    } catch (err) {
      toast.error(getErrorMessage(err, "Não foi possível excluir a tarefa."));
      setDeletingTask(null);
    }
  }

  async function handleDeleteProject() {
    try {
      await projectService.remove(project.id);
      toast.success(`Projeto "${project.name}" excluído`);
      navigate("/projects", { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err, "Não foi possível excluir o projeto."));
      setDeletingProject(false);
    }
  }

  if (notFound) {
    return (
      <div className="empty-state">
        <h3>Projeto não encontrado</h3>
        <p className="muted">Ele pode ter sido excluído ou não pertence à sua conta.</p>
        <Link to="/projects" className="btn btn-primary">
          Voltar aos projetos
        </Link>
      </div>
    );
  }
  if (!project) {
    return error ? <div className="alert alert-error">{error}</div> : <div className="skeleton" style={{ height: 200 }} aria-busy="true" />;
  }

  const pct = percentage(project.completedTasks, project.totalTasks);

  return (
    <>
      <nav className="breadcrumb" aria-label="Navegação estrutural">
        <Link to="/projects">Projetos</Link> / <span>{project.name}</span>
      </nav>

      <section className="panel detail-hero hud">
        <div>
          <span className="mono">PRJ-{String(project.id).padStart(3, "0")}</span>
          <h1>{project.name}</h1>
          <p className="muted">{project.description || "Sem descrição."}</p>
          <div className="detail-meta">
            <span className="chip">
              <Icon name="check" size={15} /> {project.completedTasks}/{project.totalTasks} concluídas
            </span>
            <span className="chip">
              <Icon name="calendar" size={15} /> Criado em {formatDate(project.createdAt?.slice(0, 10))}
            </span>
            <button type="button" className="chip" onClick={() => setEditingProject(true)}>
              <Icon name="edit" size={15} /> Editar
            </button>
            <button type="button" className="chip danger-text" onClick={() => setDeletingProject(true)}>
              <Icon name="trash" size={15} /> Excluir
            </button>
          </div>
        </div>
        <ProgressRing value={pct} label="Progresso do projeto" />
      </section>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="section-head">
        <h2>Tarefas</h2>
        <div className="header-actions">
          {!isBoard && (
            <select value={status} onChange={(event) => setStatus(event.target.value)} aria-label="Filtrar por status">
              <option value="">Todos os status</option>
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          )}
          <ViewToggle value={view} onChange={setView} />
          <button type="button" className="btn btn-primary" onClick={() => setEditingTask("new")}>
            <Icon name="plus" size={18} /> Nova tarefa
          </button>
        </div>
      </div>

      {!page ? (
        <div className="skeleton" style={{ height: 160 }} aria-busy="true" />
      ) : isBoard ? (
        <TaskBoard tasks={page.content} showProject={false} onMove={handleMove} onEdit={setEditingTask} onDelete={setDeletingTask} />
      ) : page.content.length === 0 ? (
        <div className="empty-state">
          <h3>{status ? "Nenhuma tarefa com esse status" : "Este projeto ainda não tem tarefas"}</h3>
          <p className="muted">Adicione a primeira tarefa para começar a acompanhar o progresso.</p>
        </div>
      ) : (
        <ul className="task-list">
          {page.content.map((task) => (
            <TaskItem key={task.id} task={task} showProject={false} onStatusChange={handleMove} onEdit={setEditingTask} onDelete={setDeletingTask} />
          ))}
        </ul>
      )}

      {!isBoard && <Pagination page={page} onChange={setPageNumber} />}

      {editingProject && (
        <Modal title="Editar projeto" onClose={() => setEditingProject(false)}>
          <ProjectForm
            project={project}
            onSaved={() => {
              toast.success("Projeto atualizado");
              setEditingProject(false);
              loadProject();
            }}
            onCancel={() => setEditingProject(false)}
          />
        </Modal>
      )}

      {editingTask && (
        <Modal title={editingTask === "new" ? "Nova tarefa" : "Editar tarefa"} onClose={() => setEditingTask(null)}>
          <TaskForm
            task={editingTask === "new" ? null : editingTask}
            projects={[{ id: project.id, name: project.name }]}
            defaultProjectId={project.id}
            onSaved={() => {
              toast.success(editingTask === "new" ? "Tarefa criada" : "Tarefa atualizada");
              setEditingTask(null);
              refresh();
            }}
            onCancel={() => setEditingTask(null)}
          />
        </Modal>
      )}

      {deletingTask && (
        <ConfirmDialog
          title="Excluir tarefa"
          message={`Tem certeza que deseja excluir "${deletingTask.title}"?`}
          onConfirm={handleDeleteTask}
          onCancel={() => setDeletingTask(null)}
        />
      )}

      {deletingProject && (
        <ConfirmDialog
          title="Excluir projeto"
          message={`Excluir "${project.name}" também removerá suas ${project.totalTasks} tarefas. Esta ação não pode ser desfeita.`}
          onConfirm={handleDeleteProject}
          onCancel={() => setDeletingProject(false)}
        />
      )}
    </>
  );
}

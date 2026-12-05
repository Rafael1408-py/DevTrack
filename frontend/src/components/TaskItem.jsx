import Icon from "./Icon.jsx";
import { PriorityBadge } from "./Badges.jsx";
import { STATUS_OPTIONS, formatDate } from "../utils/format.js";

/** Linha de tarefa reutilizada na lista geral e na página de detalhes do projeto. */
export default function TaskItem({ task, onStatusChange, onEdit, onDelete, showProject = true }) {
  return (
    <li className={`task-item${task.status === "CONCLUIDA" ? " done" : ""}`}>
      <div className="task-main">
        <strong className="task-title">{task.title}</strong>
        {task.description && <p className="task-desc">{task.description}</p>}
        <div className="task-meta">
          {showProject && <span className="project-tag">{task.projectName}</span>}
          <PriorityBadge priority={task.priority} />
          <span className={task.overdue ? "due overdue" : "due"}>
            <Icon name={task.overdue ? "alert" : "clock"} size={14} />
            {formatDate(task.dueDate)}
            {task.overdue && " · atrasada"}
          </span>
        </div>
      </div>

      <div className="task-actions">
        <select
          className={`status-select status-${task.status}`}
          value={task.status}
          onChange={(event) => onStatusChange(task, event.target.value)}
          aria-label={`Status de ${task.title}`}
        >
          {STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <button type="button" className="icon-btn" onClick={() => onEdit(task)} aria-label={`Editar ${task.title}`}>
          <Icon name="edit" />
        </button>
        <button type="button" className="icon-btn danger" onClick={() => onDelete(task)} aria-label={`Excluir ${task.title}`}>
          <Icon name="trash" />
        </button>
      </div>
    </li>
  );
}

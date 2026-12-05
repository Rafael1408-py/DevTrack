import { useState } from "react";
import Icon from "./Icon.jsx";
import { PriorityBadge } from "./Badges.jsx";
import { STATUS_OPTIONS, formatDate } from "../utils/format.js";

/**
 * Quadro estilo kanban. Arraste um cartão para outra coluna para mudar o status
 * (HTML5 Drag and Drop, sem biblioteca). O seletor em cada cartão serve para telas de toque.
 */
export default function TaskBoard({ tasks, onMove, onEdit, onDelete, showProject = true }) {
  const [draggingId, setDraggingId] = useState(null);
  const [overColumn, setOverColumn] = useState(null);

  function handleDrop(event, status) {
    event.preventDefault();
    const id = Number(event.dataTransfer.getData("text/plain")) || draggingId;
    const task = tasks.find((item) => item.id === id);
    setOverColumn(null);
    setDraggingId(null);
    if (task && task.status !== status) {
      onMove(task, status);
    }
  }

  return (
    <div className="board">
      {STATUS_OPTIONS.map((column) => {
        const items = tasks.filter((task) => task.status === column.value);
        return (
          <section
            key={column.value}
            className={`board-col col-${column.value}${overColumn === column.value ? " over" : ""}`}
            onDragOver={(event) => {
              event.preventDefault();
              event.dataTransfer.dropEffect = "move";
              if (overColumn !== column.value) setOverColumn(column.value);
            }}
            onDragLeave={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setOverColumn(null);
            }}
            onDrop={(event) => handleDrop(event, column.value)}
          >
            <header className="board-col-head">
              <span className="dot" aria-hidden="true" />
              <h3>{column.label}</h3>
              <span className="count">{items.length}</span>
            </header>

            <ul className="board-list">
              {items.map((task) => (
                <li
                  key={task.id}
                  className={`board-card${draggingId === task.id ? " dragging" : ""}${task.overdue ? " is-overdue" : ""}`}
                  draggable
                  onDragStart={(event) => {
                    event.dataTransfer.setData("text/plain", String(task.id));
                    event.dataTransfer.effectAllowed = "move";
                    setDraggingId(task.id);
                  }}
                  onDragEnd={() => {
                    setDraggingId(null);
                    setOverColumn(null);
                  }}
                >
                  <div className="board-card-top">
                    <PriorityBadge priority={task.priority} />
                    <div className="board-card-actions">
                      <button type="button" className="icon-btn" onClick={() => onEdit(task)} aria-label={`Editar ${task.title}`}>
                        <Icon name="edit" size={16} />
                      </button>
                      <button type="button" className="icon-btn danger" onClick={() => onDelete(task)} aria-label={`Excluir ${task.title}`}>
                        <Icon name="trash" size={16} />
                      </button>
                    </div>
                  </div>

                  <strong className="board-card-title">{task.title}</strong>
                  {showProject && <span className="project-tag">{task.projectName}</span>}

                  <div className="board-card-foot">
                    <span className={task.overdue ? "due overdue" : "due"}>
                      <Icon name={task.overdue ? "alert" : "clock"} size={14} />
                      {formatDate(task.dueDate)}
                    </span>
                    <select
                      className="move-select"
                      value={task.status}
                      onChange={(event) => onMove(task, event.target.value)}
                      aria-label={`Mover ${task.title}`}
                    >
                      {STATUS_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </li>
              ))}
              {items.length === 0 && <li className="board-empty">Arraste tarefas para cá</li>}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

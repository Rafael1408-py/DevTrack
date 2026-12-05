import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "./Icon.jsx";
import { PriorityBadge } from "./Badges.jsx";
import { taskService } from "../services/taskService.js";
import { addDays, formatLongDate, formatShortDate, parseISODate, toISODate, weekdayShort } from "../utils/format.js";

/** Agenda de 7 dias: escolha um dia e veja as tarefas com prazo nele. */
export default function WeekStrip() {
  const todayIso = toISODate(new Date());
  const [offset, setOffset] = useState(0);
  const [selected, setSelected] = useState(todayIso);
  const [tasks, setTasks] = useState(null);

  const days = useMemo(() => {
    const start = addDays(new Date(), offset * 7);
    return Array.from({ length: 7 }, (_, index) => addDays(start, index));
  }, [offset]);

  const from = toISODate(days[0]);
  const to = toISODate(days[6]);

  useEffect(() => {
    let cancelled = false;
    setTasks(null);
    taskService
      .list({ dueFrom: from, dueTo: to, size: 100, sort: "dueDate,asc" })
      .then((result) => !cancelled && setTasks(result.content))
      .catch(() => !cancelled && setTasks([]));
    return () => {
      cancelled = true;
    };
  }, [from, to]);

  useEffect(() => {
    setSelected(offset === 0 ? todayIso : from);
  }, [offset]); // eslint-disable-line react-hooks/exhaustive-deps

  const byDay = useMemo(() => {
    const groups = {};
    (tasks ?? []).forEach((task) => {
      (groups[task.dueDate] ??= []).push(task);
    });
    return groups;
  }, [tasks]);

  const selectedTasks = byDay[selected] ?? [];

  return (
    <section className="panel week">
      <header className="panel-head">
        <div>
          <span className="eyebrow">Agenda</span>
          <h2>
            {formatShortDate(days[0])} – {formatShortDate(days[6])}
          </h2>
        </div>
        <div className="week-nav">
          <button type="button" className="icon-btn" onClick={() => setOffset((value) => value - 1)} aria-label="Semana anterior">
            <Icon name="chevronLeft" />
          </button>
          <button type="button" className="chip" onClick={() => setOffset(0)} disabled={offset === 0}>
            Hoje
          </button>
          <button type="button" className="icon-btn" onClick={() => setOffset((value) => value + 1)} aria-label="Próxima semana">
            <Icon name="chevronRight" />
          </button>
        </div>
      </header>

      <div className="week-days" role="tablist" aria-label="Dias da semana">
        {days.map((day) => {
          const iso = toISODate(day);
          const list = byDay[iso] ?? [];
          return (
            <button
              key={iso}
              type="button"
              role="tab"
              aria-selected={iso === selected}
              className={`day${iso === selected ? " selected" : ""}${iso === todayIso ? " today" : ""}`}
              onClick={() => setSelected(iso)}
            >
              <span className="mono">{weekdayShort(day)}</span>
              <strong>{day.getDate()}</strong>
              <span className="day-dots" aria-label={`${list.length} tarefas`}>
                {list.slice(0, 3).map((task) => (
                  <i key={task.id} className={`dot-${task.status}`} />
                ))}
              </span>
            </button>
          );
        })}
      </div>

      <div className="week-list">
        <span className="eyebrow">{formatLongDate(parseISODate(selected))}</span>
        {tasks === null ? (
          <div className="skeleton" style={{ height: 56, marginTop: 10 }} />
        ) : selectedTasks.length === 0 ? (
          <p className="muted week-empty">Nenhuma tarefa com prazo neste dia.</p>
        ) : (
          <ul>
            {selectedTasks.map((task) => (
              <li key={task.id} className={`block block-${task.status}`}>
                <Link to={`/projects/${task.projectId}`}>
                  <strong>{task.title}</strong>
                  <small>{task.projectName}</small>
                </Link>
                <PriorityBadge priority={task.priority} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

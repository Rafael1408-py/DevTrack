import { PRIORITY_LABEL, STATUS_LABEL } from "../utils/format.js";

export function StatusBadge({ status }) {
  return <span className={`badge status-${status}`}>{STATUS_LABEL[status] ?? status}</span>;
}

export function PriorityBadge({ priority }) {
  return (
    <span className={`prio prio-${priority}`}>
      <i aria-hidden="true" />
      {PRIORITY_LABEL[priority] ?? priority}
    </span>
  );
}

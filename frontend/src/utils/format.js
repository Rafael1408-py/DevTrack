export const STATUS_OPTIONS = [
  { value: "PENDENTE", label: "Pendente" },
  { value: "EM_ANDAMENTO", label: "Em andamento" },
  { value: "CONCLUIDA", label: "Concluída" },
];

export const PRIORITY_OPTIONS = [
  { value: "BAIXA", label: "Baixa" },
  { value: "MEDIA", label: "Média" },
  { value: "ALTA", label: "Alta" },
];

export const STATUS_LABEL = Object.fromEntries(STATUS_OPTIONS.map((o) => [o.value, o.label]));
export const PRIORITY_LABEL = Object.fromEntries(PRIORITY_OPTIONS.map((o) => [o.value, o.label]));

/** Converte um Date para "yyyy-MM-dd" usando o fuso local (toISOString usaria UTC). */
export function toISODate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function addDays(date, days) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

/** "2026-12-01" -> "01/12/2026" sem passar por Date (evita deslocamento de fuso). */
export function formatDate(isoDate) {
  if (!isoDate) return "Sem prazo";
  const [year, month, day] = isoDate.split("-");
  return `${day}/${month}/${year}`;
}

export function percentage(part, total) {
  return total === 0 ? 0 : Math.round((part / total) * 100);
}

/** "2026-12-01" -> Date local (meia-noite), sem deslocamento de fuso. */
export function parseISODate(isoDate) {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function weekdayShort(date) {
  return new Intl.DateTimeFormat("pt-BR", { weekday: "short" }).format(date).replace(/\./g, "");
}

export function formatLongDate(date) {
  return new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long" }).format(date);
}

export function formatShortDate(date) {
  return new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "short" }).format(date).replace(/\./g, "");
}

/** Recalcula "atrasada" no cliente (usado nas atualizações otimistas do quadro). */
export function computeOverdue(dueDate, status) {
  return Boolean(dueDate) && status !== "CONCLUIDA" && dueDate < toISODate(new Date());
}

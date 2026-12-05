const SIZE = 200;
const STROKE = 26;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/**
 * Gráfico de rosca em SVG puro. É "controlado": quem usa decide qual fatia está ativa,
 * assim a legenda ao lado e o gráfico reagem juntos ao hover.
 */
export default function DonutChart({ segments, total, idleLabel, active, onActive, onSelect }) {
  const visible = segments.filter((segment) => segment.value > 0);
  const gap = visible.length > 1 ? 3 : 0;
  const current = segments.find((segment) => segment.key === active);
  let offset = 0;

  return (
    <div className="donut">
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={`${total} tarefas no total`}>
        <circle className="donut-track" cx={SIZE / 2} cy={SIZE / 2} r={RADIUS} fill="none" strokeWidth={STROKE} />
        <g transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}>
          {visible.map((segment) => {
            const length = (segment.value / total) * CIRCUMFERENCE;
            const dash = Math.max(length - gap, 0.5);
            const element = (
              <circle
                key={segment.key}
                className="donut-seg"
                cx={SIZE / 2}
                cy={SIZE / 2}
                r={RADIUS}
                fill="none"
                style={{
                  stroke: segment.color,
                  strokeWidth: active === segment.key ? STROKE + 8 : STROKE,
                  opacity: active && active !== segment.key ? 0.45 : 1,
                }}
                strokeDasharray={`${dash} ${CIRCUMFERENCE - dash}`}
                strokeDashoffset={-offset}
                tabIndex={0}
                role="button"
                aria-label={`${segment.label}: ${segment.value}`}
                onMouseEnter={() => onActive(segment.key)}
                onMouseLeave={() => onActive(null)}
                onFocus={() => onActive(segment.key)}
                onBlur={() => onActive(null)}
                onClick={() => onSelect?.(segment.key)}
                onKeyDown={(event) => event.key === "Enter" && onSelect?.(segment.key)}
              />
            );
            offset += length;
            return element;
          })}
        </g>
      </svg>

      <div className="donut-center">
        <strong>{current ? current.value : total}</strong>
        <span>{current ? current.label : idleLabel}</span>
      </div>
    </div>
  );
}

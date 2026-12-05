import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { dashboardService } from "../services/dashboardService.js";
import { getErrorMessage } from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import AnimatedNumber from "../components/AnimatedNumber.jsx";
import DonutChart from "../components/DonutChart.jsx";
import ProgressBar from "../components/ProgressBar.jsx";
import WeekStrip from "../components/WeekStrip.jsx";
import Icon from "../components/Icon.jsx";
import { STATUS_OPTIONS, formatDate, percentage } from "../utils/format.js";

const STATUS_COLOR = {
  PENDENTE: "var(--st-PENDENTE)",
  EM_ANDAMENTO: "var(--st-EM_ANDAMENTO)",
  CONCLUIDA: "var(--st-CONCLUIDA)",
};

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Bom dia";
  if (hour < 18) return "Boa tarde";
  return "Boa noite";
}

function Tile({ to, tone, label, value, hint }) {
  return (
    <Link to={to} className={`tile tile-${tone}`}>
      <span className="eyebrow">{label}</span>
      <span className="tile-arrow">
        <Icon name="arrowRight" size={16} />
      </span>
      <div>
        <strong className="tile-num">
          <AnimatedNumber value={value} />
        </strong>
        <small className="tile-hint">{hint}</small>
      </div>
    </Link>
  );
}

function DashboardSkeleton() {
  return (
    <div className="dash" aria-busy="true" aria-label="Carregando">
      <div className="skeleton sk-hero" />
      <div className="skeleton sk-tiles" />
      <div className="skeleton sk-wide" />
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [active, setActive] = useState(null);

  useEffect(() => {
    dashboardService
      .get()
      .then(setData)
      .catch((err) => setError(getErrorMessage(err, "Não foi possível carregar o dashboard.")));
  }, []);

  if (error) {
    return <div className="alert alert-error">{error}</div>;
  }
  if (!data) {
    return <DashboardSkeleton />;
  }

  const segments = STATUS_OPTIONS.map((option) => ({
    key: option.value,
    label: option.label,
    value: data.tasksByStatus[option.value] ?? 0,
    color: STATUS_COLOR[option.value],
  }));
  const next = data.upcomingTasks[0];
  const completed = data.tasksByStatus.CONCLUIDA ?? 0;

  return (
    <>
      <header className="page-header">
        <div>
          <span className="eyebrow">
            {greeting()}, {user?.name?.split(" ")[0]}
          </span>
          <h1>Visão geral</h1>
        </div>
        <Link to="/tasks" className="btn btn-primary">
          <Icon name="check" size={18} /> Ver tarefas
        </Link>
      </header>

      <div className="dash">
        <section className="panel hero hud">
          <header className="panel-head">
            <div>
              <span className="eyebrow">Progresso geral</span>
              <h2 className="big-number">
                <AnimatedNumber value={Math.round(data.completionRate)} suffix="%" />
              </h2>
              <p className="muted">das tarefas concluídas</p>
            </div>
          </header>

          <div className="hero-body">
            <DonutChart
              segments={segments}
              total={data.totalTasks}
              idleLabel="tarefas"
              active={active}
              onActive={setActive}
              onSelect={(status) => navigate(`/tasks?status=${status}`)}
            />
            <ul className="legend">
              {segments.map((segment) => (
                <li key={segment.key} className={active === segment.key ? "on" : ""}>
                  <button
                    type="button"
                    onMouseEnter={() => setActive(segment.key)}
                    onMouseLeave={() => setActive(null)}
                    onClick={() => navigate(`/tasks?status=${segment.key}`)}
                  >
                    <i style={{ background: segment.color }} />
                    <span>{segment.label}</span>
                    <strong>{segment.value}</strong>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="chips-row">
            <Link to="/tasks?due=overdue" className="chip warn">
              Atrasadas <b>{data.overdueTasks}</b>
            </Link>
            <Link to="/tasks?due=week" className="chip">
              Vencem em 7 dias <b>{data.dueSoonTasks}</b>
            </Link>
          </div>
        </section>

        <div className="tiles">
          <Tile to="/projects" tone="lilac" label="Projetos" value={data.totalProjects} hint="na sua conta" />
          <Tile to="/tasks?status=CONCLUIDA" tone="acid" label="Concluídas" value={completed} hint={`de ${data.totalTasks} tarefas`} />
          <Tile
            to="/tasks?due=overdue"
            tone="orange"
            label="Atrasadas"
            value={data.overdueTasks}
            hint={data.overdueTasks === 0 ? "tudo em dia" : "precisam de atenção"}
          />
        </div>

        <WeekStrip />

        <div className="side">
          <section className="panel focus">
            <span className="eyebrow">{next ? "Próximo prazo" : "Situação"}</span>
            {next ? (
              <>
                <h3>{next.title}</h3>
                <p>
                  {next.projectName} · {formatDate(next.dueDate)}
                  {next.overdue && " · atrasada"}
                </p>
                <div className="focus-actions">
                  <Link to={`/projects/${next.projectId}`} className="btn btn-primary">
                    Abrir projeto
                  </Link>
                  <Link to="/tasks?due=week" className="btn btn-secondary" style={{ color: "#f1ebff", borderColor: "rgba(205,188,240,.3)" }}>
                    Ver semana
                  </Link>
                </div>
              </>
            ) : (
              <>
                <h3>Nenhum prazo em aberto</h3>
                <p>Crie tarefas com data para acompanhar aqui.</p>
                <div className="focus-actions">
                  <Link to="/tasks" className="btn btn-primary">
                    Ir para tarefas
                  </Link>
                </div>
              </>
            )}
            <svg className="focus-art" viewBox="0 0 200 200" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <polygon points="100,10 178,55 178,145 100,190 22,145 22,55" />
              <polygon points="100,45 148,72 148,128 100,155 52,128 52,72" />
              <circle cx="100" cy="100" r="8" fill="var(--eva-orange)" stroke="none" />
            </svg>
          </section>

          <section className="panel">
            <header className="panel-head">
              <div>
                <span className="eyebrow">Projetos</span>
                <h2>Progresso</h2>
              </div>
              <Link to="/projects" className="chip">
                Ver todos
              </Link>
            </header>

            {data.projects.length === 0 ? (
              <p className="muted">
                Você ainda não tem projetos. <Link to="/projects">Crie o primeiro</Link>.
              </p>
            ) : (
              <ul className="proj-list">
                {data.projects.slice(0, 5).map((project) => {
                  const pct = percentage(project.completedTasks, project.totalTasks);
                  return (
                    <li key={project.id}>
                      <Link to={`/projects/${project.id}`} className="proj-row">
                        <div className="bars-row">
                          <strong>{project.name}</strong>
                          <span className="mono">
                            {project.completedTasks}/{project.totalTasks} · {pct}%
                          </span>
                        </div>
                        <ProgressBar value={pct} label={`Progresso de ${project.name}`} />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </div>
    </>
  );
}

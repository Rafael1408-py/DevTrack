import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useTheme } from "../context/ThemeContext.jsx";
import Icon from "./Icon.jsx";
import Logo from "./Logo.jsx";

const NAV_ITEMS = [
  { to: "/", label: "Visão geral", icon: "dashboard", end: true },
  { to: "/projects", label: "Projetos", icon: "folder" },
  { to: "/tasks", label: "Tarefas", icon: "check" },
];

function todayLabel() {
  return new Intl.DateTimeFormat("pt-BR", { weekday: "short", day: "2-digit", month: "short", year: "numeric" })
    .format(new Date())
    .replace(/\./g, "");
}

export default function Layout() {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="stage">
      <div className="frame">
        <aside className="rail">
          <div className="rail-inner">
            <NavLink to="/" className="logo-tile" aria-label="DevTrack" data-label="DevTrack">
              <Logo />
            </NavLink>

            <nav className="rail-nav" aria-label="Navegação principal">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) => `rail-link${isActive ? " active" : ""}`}
                  data-label={item.label}
                  aria-label={item.label}
                >
                  <Icon name={item.icon} size={22} />
                </NavLink>
              ))}
            </nav>

            <button type="button" className="rail-link rail-logout" data-label="Sair" aria-label="Sair" onClick={handleLogout}>
              <Icon name="logout" size={22} />
            </button>
          </div>
        </aside>

        <div className="main">
          <header className="topbar">
            <span className="topbar-brand">
              <Logo size={20} /> DevTrack
            </span>
            <span className="mono topbar-date">{todayLabel()}</span>

            <div className="topbar-right">
              <div className="segmented" role="group" aria-label="Tema">
                <button type="button" className={theme === "dark" ? "on" : ""} aria-pressed={theme === "dark"} onClick={() => setTheme("dark")}>
                  <Icon name="moon" size={15} /> <span className="txt">Escuro</span>
                </button>
                <button type="button" className={theme === "light" ? "on" : ""} aria-pressed={theme === "light"} onClick={() => setTheme("light")}>
                  <Icon name="sun" size={15} /> <span className="txt">Claro</span>
                </button>
              </div>

              <div className="user-chip" title={user?.email}>
                <span className="avatar">{user?.name?.charAt(0).toUpperCase()}</span>
                <span className="user-name">{user?.name?.split(" ")[0]}</span>
              </div>
            </div>
          </header>

          <main className="content">
            <div className="page" key={location.pathname}>
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

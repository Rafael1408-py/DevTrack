import Logo from "./Logo.jsx";

function hexPoints(cx, cy, radius) {
  return Array.from({ length: 6 }, (_, i) => {
    const angle = (Math.PI / 3) * i - Math.PI / 2;
    return `${(cx + radius * Math.cos(angle)).toFixed(1)},${(cy + radius * Math.sin(angle)).toFixed(1)}`;
  }).join(" ");
}

/** Estrutura compartilhada de login e cadastro: arte à esquerda, formulário à direita. */
export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="auth">
      <aside className="auth-art" aria-hidden="true">
        <svg className="auth-hex" viewBox="0 0 400 400">
          <g className="spin-slow">
            <polygon points={hexPoints(200, 200, 185)} fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.25" />
            <polygon points={hexPoints(200, 200, 150)} fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.45" />
          </g>
          <g className="spin-rev">
            <polygon points={hexPoints(200, 200, 112)} fill="none" stroke="currentColor" strokeWidth="2" opacity="0.7" />
            <polygon points={hexPoints(200, 200, 74)} fill="none" stroke="currentColor" strokeWidth="3" />
          </g>
          <circle cx="200" cy="200" r="9" fill="var(--eva-orange)" />
        </svg>

        <div className="auth-art-copy">
          <span className="mono">DevTrack // v1.0</span>
          <p>Projetos, prazos e foco. Tudo sob controle.</p>
        </div>
      </aside>

      <section className="auth-panel">
        <div className="auth-box">
          <div className="auth-brand">
            <span className="logo-tile sm">
              <Logo size={20} />
            </span>
            <span>DevTrack</span>
          </div>
          <h1>{title}</h1>
          <p className="muted">{subtitle}</p>
          {children}
          <p className="auth-footer">{footer}</p>
        </div>
      </section>
    </div>
  );
}

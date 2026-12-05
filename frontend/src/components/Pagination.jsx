export default function Pagination({ page, onChange }) {
  if (!page || page.totalPages <= 1) return null;

  return (
    <nav className="pagination" aria-label="Paginação">
      <button type="button" className="btn btn-secondary" disabled={page.first} onClick={() => onChange(page.page - 1)}>
        Anterior
      </button>
      <span className="muted">
        Página {page.page + 1} de {page.totalPages} · {page.totalElements} itens
      </span>
      <button type="button" className="btn btn-secondary" disabled={page.last} onClick={() => onChange(page.page + 1)}>
        Próxima
      </button>
    </nav>
  );
}

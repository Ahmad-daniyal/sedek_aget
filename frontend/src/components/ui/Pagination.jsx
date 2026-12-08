export default function Pagination({ meta, onPage }) {
  if (!meta || meta.lastPage <= 1) {
    return null;
  }

  return (
    <nav className="pagination-row" aria-label="Navigasi halaman">
      <button
        type="button"
        className="btn-app btn-app--ghost btn-app--sm"
        disabled={meta.currentPage <= 1}
        onClick={() => onPage(meta.currentPage - 1)}
      >
        Sebelumnya
      </button>
      <span>
        Halaman {meta.currentPage} dari {meta.lastPage} · {meta.total} data
      </span>
      <button
        type="button"
        className="btn-app btn-app--ghost btn-app--sm"
        disabled={meta.currentPage >= meta.lastPage}
        onClick={() => onPage(meta.currentPage + 1)}
      >
        Berikutnya
      </button>
    </nav>
  );
}

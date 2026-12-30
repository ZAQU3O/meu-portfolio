'use client';

interface PaginationProps {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  tone?: 'light' | 'dark';
  compact?: boolean;
}

export function Pagination({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  tone = 'light',
  compact = false,
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  if (totalPages <= 1) return null;

  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const start = (safePage - 1) * pageSize + 1;
  const end = Math.min(totalItems, safePage * pageSize);

  const pages: Array<number | 'ellipsis'> = [];
  for (let p = 1; p <= totalPages; p++) {
    if (
      totalPages <= 7 ||
      p === 1 ||
      p === totalPages ||
      (p >= safePage - 1 && p <= safePage + 1)
    ) {
      pages.push(p);
    } else if (pages[pages.length - 1] !== 'ellipsis') {
      pages.push('ellipsis');
    }
  }

  return (
    <nav
      className={`pagination-bar is-${tone} ${compact ? 'is-compact' : ''}`}
      aria-label="Paginação"
    >
      {!compact && (
        <span className="pagination-summary">
          Mostrando <strong>{start}–{end}</strong> de <strong>{totalItems}</strong>
        </span>
      )}

      <div className="pagination-controls">
        <button
          type="button"
          className="pagination-btn"
          disabled={safePage <= 1}
          onClick={() => onPageChange(safePage - 1)}
          aria-label="Página anterior"
        >
          <i className="ri-arrow-left-s-line" />
          {!compact && <span>Anterior</span>}
        </button>

        <div className="pagination-pages">
          {pages.map((item, idx) =>
            item === 'ellipsis' ? (
              <span key={`e-${idx}`} className="pagination-ellipsis">
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                className={`pagination-page ${item === safePage ? 'active' : ''}`}
                aria-current={item === safePage ? 'page' : undefined}
                onClick={() => onPageChange(item)}
              >
                {item}
              </button>
            )
          )}
        </div>

        <button
          type="button"
          className="pagination-btn"
          disabled={safePage >= totalPages}
          onClick={() => onPageChange(safePage + 1)}
          aria-label="Próxima página"
        >
          {!compact && <span>Próxima</span>}
          <i className="ri-arrow-right-s-line" />
        </button>
      </div>
    </nav>
  );
}

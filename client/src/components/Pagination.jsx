import "./Pagination.css";

// Which buttons to show: always the first, the last and the current with its
// neighbours, "…" instead of the rest. Never more than 7 items.
function getPageItems(page, pageCount) {
  const range = (from, to) =>
    Array.from({ length: to - from + 1 }, (_, index) => from + index);

  if (pageCount <= 7) return range(1, pageCount);
  if (page <= 4) return [...range(1, 5), "…", pageCount];
  if (page >= pageCount - 3)
    return [1, "…", ...range(pageCount - 4, pageCount)];
  return [1, "…", page - 1, page, page + 1, "…", pageCount];
}

// "Showing 1–5 of 24" and the page buttons (PPA Fig. 24)
export default function Pagination({ page, pageSize, total, onChange }) {
  const pageCount = Math.ceil(total / pageSize);
  const first = (page - 1) * pageSize + 1;
  const last = Math.min(page * pageSize, total);
  const items = getPageItems(page, pageCount);

  return (
    <div className="pagination">
      <span className="pagination__info">
        Rāda {first}–{last} no {total}
      </span>

      {pageCount > 1 && (
        <nav className="pagination__pages" aria-label="Lapas">
          <button
            type="button"
            className="pagination__button"
            aria-label="Iepriekšējā lapa"
            disabled={page === 1}
            onClick={() => onChange(page - 1)}
          >
            ‹
          </button>
          {items.map((item, index) =>
            item === "…" ? (
              <span key={`gap-${index}`} className="pagination__gap">
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                className="pagination__button"
                aria-current={item === page ? "page" : undefined}
                onClick={() => onChange(item)}
              >
                {item}
              </button>
            ),
          )}
          <button
            type="button"
            className="pagination__button"
            aria-label="Nākamā lapa"
            disabled={page === pageCount}
            onClick={() => onChange(page + 1)}
          >
            ›
          </button>
        </nav>
      )}
    </div>
  );
}

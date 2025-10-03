import React, { useEffect, useState } from "react";
import { useData } from "../state/DataContext";
import { Link } from "react-router-dom";
import { FixedSizeList as List } from "react-window";
import '../app.css';

function Items() {
  const { items, meta, loading, error, fetchItems } = useData();
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);

  // Fetch with aborting when unmounting or params change (fixes memory leak).
  useEffect(() => {
    const ctrl = new AbortController();
    fetchItems({ q, page, limit, signal: ctrl.signal });
    return () => ctrl.abort();
  }, [q, page, limit, fetchItems]);

  const Row = ({ index, style }) => {
    const item = items[index];
    if (!item) return null;
    return (
      <div style={style} className="row">
        <Link to={`/items/${item.id}`}>{item.name}</Link>
        <span className="muted">
          {" "}
          — {item.category} • ${item.price}
        </span>
      </div>
    );
  };

  const total = meta.total || 0;
  const totalPages = meta.pages || 1;

  return (
    <div className="container">
      <h1>Items</h1>

      <div className="toolbar">
        <input
          aria-label="Search items"
          placeholder="Search by name or category…"
          value={q}
          onChange={(e) => {
            setPage(1);
            setQ(e.target.value);
          }}
        />
        <select
          aria-label="Page size"
          value={limit}
          onChange={(e) => {
            setPage(1);
            setLimit(Number(e.target.value));
          }}
        >
          <option value={10}>10</option>

          <option value={20}>20</option>
          <option value={50}>50</option>
        </select>
      </div>

      {loading && (
        <div role="status" aria-live="polite" className="skeleton">
          Loading items…
        </div>
      )}

      {error && (
        <div className="error" role="alert">
          {error}
        </div>
      )}

      {!loading && items.length === 0 && (
        <p className="muted">No items match your query.</p>
      )}


      <List height={400} itemCount={items.length} itemSize={44} width={"100%"} >
        {Row}
      </List>

      <div className="pager" role="navigation" aria-label="Pagination">
        <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
          Prev
        </button>
        <span className="muted">
          {" "}
          Page {page} / {totalPages} — {total} total{" "}
        </span>
        <button
          disabled={page >= totalPages}
          onClick={() => setPage((p) => p + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}

export default Items;

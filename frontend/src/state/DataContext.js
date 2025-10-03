import React, { createContext, useCallback, useContext, useState } from "react";

const DataContext = createContext(null);

export function DataProvider({ children }) {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, pages: 1, limit: 20 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch items with server-side pagination & search.
  const fetchItems = useCallback(
    async ({ q = "", page = 1, limit = 20, signal } = {}) => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: String(limit),
        });

        if (q) params.set("q", q);
        const res = await fetch(
          `http://localhost:3001/api/items?${params.toString()}`,
          { signal }
        );
        if (!res.ok) throw new Error(`Failed to fetch: ${res.status}`);
      
        const json = await res.json();
      
        setItems(json.items || []);
        setMeta({
          total: json.total,
          page: json.page,
          pages: json.pages,
          limit: json.limit,
        });
      } catch (e) {
        // If aborted, dont do anyhting
        if (e.name !== "AbortError") {
          console.error(e);
          setError(e.message || "Unexpected error");
        }
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return (
    <DataContext.Provider value={{ items, meta, loading, error, fetchItems }}>
      {children}
    </DataContext.Provider>
  );
}

export const useData = () => useContext(DataContext);

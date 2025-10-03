# SOLUTION

## A). Backend

# 1) Refactr blocking IO (items routes)
- Swapped out the blocking calls for `non-blocking fs.promises` in `backend/src/routes/items.js`
- Added a lightweight JSON parse guard and an atomic write `(.tmp + rename)` so we don’t corrupt the file if something crashes mid-write.
- Exposed `GET /api/items/:id` and added basic validation on `POST /api/items` to cover common edge cases.
- You can point the code at a different data file via `process.env.DATA_PATH` to make testing painless.

# 2) Performance: cache in `/api/stats`
- Put a simple in-memory cache in `backend/src/routes/stats.js`.
- It `invalidates` whenever the data file’s mtime changes, and we also add a 30s TTL for extra safety.
- ReuSed the mean helper from `utils/stats.js` to keep the math consistent.

# 3) Testing (Jest)
- Exported the Express app from `backend/src/index.js ` and only start the server when the file is run directly (so tests don’t try to grab a port).
- Wrote unit/integration tests with `jest & supertest` in `backend/__tests__/items.test.js`:
- Good paths for `GET /api/items, GET /api/items/:id, and POST /api/items`
- Error paths for a bad id (code400) and for invalid create payloads (422).

# How to run

```bash
# backend
cd backend
npm i
npm test

# (optional) start the server locally
npm start
```

# Trade‑offs
- In‑memory cache keeps things simple. For multi‑process deployments, a shared cache (Redis) or an LRU cache behind a service should works better.
- Atomic file writes using a single `.tmp` per write keeps code small; to be more eficient, a real datastore is recommended.
- Validation is intentionally minimal; should use `zod`/`yup` or `express-validator` as the API surface grows.



## B). Frontend

# 1) Memory leak fix
Stopped the “setState after unmount” issue in `Items.js` using an `AbortController`. If the query/page changes or the component unmounts, we cancel the fetch. No more stray updates, no leaks.

# 2) Pagination & server-side search
- `fetchItems({ q, page, limit })` builds the query string and hits the updated endpoint. In the UI you get a search box, a page-size dropdown, and prev/next buttons that disable properly. The server returns `{ items, total, page, pages, limit }`, so the client has everything it needs.
- Backend `/api/items` supports `q`, `page`, `limit` and returns `{ items, total, page, pages, limit }`.

# 3) Performance (virtualization)
- Big lists stay smooth thanks to `react-window`. We only render what’s visible, so scrolling stays snappy.

# 4) UI/UX polish
- Added simple skeleton, error surface, accessible labels, and lightweight styling.

# 5) Tests
- With `React Testing Library` we check that:
- the initial fetch uses the right params `(page=1, limit=20);`
- typing in the search box triggers another fetch with q.

# How to run frontend
```bash
cd frontend
npm i
npm start
npm test

```


const express = require("express");
const { readFile, writeFile } = require("fs").promises;
const fs = require("fs");
const path = require("path");
const router = express.Router();

// Allow overriding data path via env (useful in tests)
const DEFAULT_DATA_PATH = path.join(__dirname, "../../../data/items.json");

const DATA_PATH = process.env.DATA_PATH || DEFAULT_DATA_PATH;

// helper to safely parse JSON and handle errors
function safeJSONParse(buf) {
  try {
    return JSON.parse(buf.toString("utf8"));
  } catch (e) {
    const err = new Error("Corrupted JSON in items data store");
    err.status = 500;
    throw err;
  }
}

// Async utility to read items non‑blocking
async function readItems() {
  const raw = await readFile(DATA_PATH);
  return safeJSONParse(raw);
}

// Async utility to persist items non‑blocking
async function writeItems(items) {
  const tmpPath = DATA_PATH + ".tmp";

  // wrote atomically to reduce corruption risk on crashes.
  await writeFile(tmpPath, JSON.stringify(items, null, 2), "utf8");
  await fs.promises.rename(tmpPath, DATA_PATH);
}

// GET /api/items?q=&page=&limit=
router.get("/", async (req, res, next) => {
  try {
    const q = String(req.query.q || "")
      .trim()
      .toLowerCase();
    const page = Math.max(1, parseInt(req.query.page || "1", 10));
    const limit = Math.min(
      100,
      Math.max(1, parseInt(req.query.limit || "20", 10))
    );

    const all = await readItems();
    let filtered = all;
    if (q) {
      filtered = all.filter(
        (i) =>
          String(i.name).toLowerCase().includes(q) ||
          String(i.category).toLowerCase().includes(q)
      );
    }
    const total = filtered.length;
    const start = (page - 1) * limit;
    const end = start + limit;
    const pageItems = filtered.slice(start, end);

    res.json({
      items: pageItems,
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/items/:id
router.get("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      const e = new Error("Invalid id");
      e.status = 400;
      throw e;
    }
    const items = await readItems();
    const found = items.find((i) => Number(i.id) === id);
    if (!found) {
      const e = new Error("Item not found");
      e.status = 404;
      throw e;
    }
    res.json(found);
  } catch (err) {
    next(err);
  }
});

// POST /api/items
router.post("/", async (req, res, next) => {
  try {
    // minimal validation (should be more robust in real app)
    const { name, category, price } = req.body || {};
    if (!name || !category || typeof price !== "number") {
      const e = new Error(
        "Invalid payload: name, category, price (number) are required"
      );
      e.status = 422;
      throw e;
    }
    const items = await readItems();
    const newId =
      (items.reduce((m, it) => Math.max(m, Number(it.id) || 0), 0) || 0) + 1;
    const item = { id: newId, name, category, price };
    items.push(item);

    await writeItems(items);

    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
});

module.exports = router;

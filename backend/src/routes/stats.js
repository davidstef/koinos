const express = require("express");
const { readFile, stat } = require("fs").promises;
const path = require("path");
const { mean } = require("../utils/stats");
const router = express.Router();

const DEFAULT_DATA_PATH = path.join(__dirname, "../../data/items.json");
const DATA_PATH = process.env.DATA_PATH || DEFAULT_DATA_PATH;

// In‑memory cache with mtime guard & TTL added
let cache = {
  value: null,
  mtimeMs: 0,
  lastCalcAt: 0,
};
const TTL_MS = 30_000; // 30s is plenty for demo

async function computeStats() {
  const raw = await readFile(DATA_PATH, "utf8");
  const items = JSON.parse(raw);

  const prices = items.map((i) => i.price);
  const stats = {
    total: items.length,
    averagePrice: prices.length ? mean(prices) : 0,
  };
  return stats;
}

router.get("/", async (req, res, next) => {
  try {
    const info = await stat(DATA_PATH);
    const now = Date.now();
    const mtimeMs = info.mtimeMs || +info.mtime;

    const isFresh =
      cache.value &&
      cache.mtimeMs === mtimeMs &&
      now - cache.lastCalcAt < TTL_MS;

    if (isFresh) {
      return res.json({ ...cache.value, _cache: true });
    }

    
    const value = await computeStats();
    cache = { value, mtimeMs, lastCalcAt: now };
    res.json({ ...value, _cache: false });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

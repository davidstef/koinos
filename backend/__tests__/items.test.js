const path = require("path");
const fs = require("fs");
const request = require("supertest");

// I used a dedicated temp data file so we don't touch the real data.
const TEST_DATA_PATH = path.join(__dirname, "..", "tmp.items.json");
process.env.DATA_PATH = TEST_DATA_PATH;

const app = require("../src/index");

function resetData(items) {
  fs.writeFileSync(TEST_DATA_PATH, JSON.stringify(items, null, 2), "utf8");
}

describe("Items routes", () => {
  beforeAll(() => {
    resetData([
      { id: 1, name: "Xqwer", category: "cat1A", price: 10 },
      { id: 2, name: "Cvbnm", category: "cat2B", price: 20 },
    ]);
  });

  afterAll(() => {
    try {
      fs.unlinkSync(TEST_DATA_PATH);
    } catch (_) {}
  });

  test("GET /api/items returns a paginated list", async () => {
    const res = await request(app).get("/api/items").expect(200);
    expect(Array.isArray(res.body.items)).toBe(true);
    expect(res.body.items).toHaveLength(2);
    expect(res.body.total).toBe(2);
    expect(res.body.page).toBe(1);
  });

  test("GET /api/items/:id returns a single item", async () => {
    const res = await request(app).get("/api/items/1").expect(200);

    expect(res.body).toMatchObject({ id: 1, name: "Xqwer" });
  });

  test("GET /api/items/:id with bad id returns 400", async () => {
    await request(app).get("/api/items/not-a-number").expect(400);
  });

  test("POST /api/items creates an item", async () => {
    const res = await request(app)
      .post("/api/items")
      .send({ name: "Z", category: "cat1A", price: 30 })
      .expect(201);

    expect(res.body).toMatchObject({ name: "Z", category: "cat1A", price: 30 });

    const all = await request(app).get("/api/items").expect(200);
    expect(all.body.items).toHaveLength(3);
    expect(all.body.total).toBe(3);
  });

  test("POST /api/items with invalid payload returns 422", async () => {
    await request(app).post("/api/items").send({ name: "Bad" }).expect(422);
  });
});

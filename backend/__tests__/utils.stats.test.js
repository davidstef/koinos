const { mean } = require("../src/utils/stats");

describe("utils/stats.mean", () => {
  test("returns 0 for empty array", () => {
    expect(mean([])).toBe(0);
  });

  test("compuutes average of numeric values", () => {
    expect(mean([10, 20, 30])).toBe(20);
  });

  test("ignores no-numeric values", () => {
    expect(mean([10, "20", "abc", null, undefined, Infinity, -Infinity])).toBe(
      10
    );
  });

  test("returns 0 for non-array input", () => {
    expect(mean(null)).toBe(0);

    expect(mean({})).toBe(0);
  });
});

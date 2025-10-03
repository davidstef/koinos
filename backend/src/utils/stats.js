function mean(arr) {
  if (!Array.isArray(arr)) return 0;

  // Turn "20" -> 20; drop NaN, Infinity, -Infinity, null/undefined after coercion
  const nums = arr.map(Number).filter(Number.isFinite);

  if (nums.length === 0) return 0;

  const sum = nums.reduce((a, b) => a + b, 0);
  return sum / nums.length;
}

module.exports = { mean };

import { performance } from "node:perf_hooks";
// this is client observed time: network + driver + server, not pure server time
export async function measureAsync(taskFunction) {
  const startTime = performance.now();
  await taskFunction();
  return performance.now() - startTime;
}
// median is better than average because one slow run does not ruin it
export function calculateStats(durations) {
  const sorted = [...durations].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  const median =
    sorted.length % 2 === 0
      ? (sorted[middle - 1] + sorted[middle]) / 2
      : sorted[middle];
  return {
    runs: sorted.length,
    medianMs: median,
    minMs: sorted[0],
    maxMs: sorted[sorted.length - 1],
  };
}
// first run is a warm up (connection, cache) and is not counted
export async function runBenchmark(
  name,
  taskFunction,
  { runs = 10, beforeEach, afterEach } = {},
) {
  const durations = [];
  for (let i = 0; i <= runs; i++) {
    if (beforeEach) await beforeEach();
    const duration = await measureAsync(taskFunction);
    if (afterEach) await afterEach();
    if (i > 0) durations.push(duration);
  }
  return { name, ...calculateStats(durations) };
}
export function printBenchmarkTable(results) {
  console.table(
    results.map((result) => ({
      test: result.name,
      runs: result.runs,
      "median (ms)": result.medianMs.toFixed(2),
      "min (ms)": result.minMs.toFixed(2),
      "max (ms)": result.maxMs.toFixed(2),
    })),
  );
}

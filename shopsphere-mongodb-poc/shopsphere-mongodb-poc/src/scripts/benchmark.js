import { connectDB, closeDB } from "../config/database.js";
import { generateUsers } from "../data/generateData.js";
import { runBenchmark, printBenchmarkTable } from "../utils/performance.js";
import { getMonthlyRevenuePipeline } from "../queries/analyticsQueries.js";


// benchmark users get their own prefix so cleanup never touches real data
function buildBenchmarkUsers() {
  return generateUsers(50).map((user, index) => ({
    ...user,
    customerCode: `BENCH-${String(index + 1).padStart(4, "0")}`,
    email: `bench${index + 1}@example.test`,
  }));
}
async function benchmark() {
  let users = null;
  try {
    const db = await connectDB();
    users = db.collection("users");
    const orders = db.collection("orders");
    const cleanup = () =>
      users.deleteMany({ customerCode: { $regex: "^BENCH-" } });
    // insertMany adds _id to the objects, so fresh docs are built before every run
    let pendingDocs = [];
    const results = [];
    results.push(
      await runBenchmark(
        "Insert 50 users",
        () => users.insertMany(pendingDocs),
        {
          runs: 10,
          beforeEach: () => {
            pendingDocs = buildBenchmarkUsers();
          },
          afterEach: cleanup,
        },
      ),
    );
    results.push(
      await runBenchmark(
        "Find active users",
        () => users.find({ "account.status": "active" }).toArray(),
        { runs: 10 },
      ),
    );
    results.push(
      await runBenchmark(
        "Monthly revenue aggregation",
        () => orders.aggregate(getMonthlyRevenuePipeline()).toArray(),
        { runs: 10 },
      ),
    );
    console.log(
      `\nEnvironment: ${process.env.DB_ENV || "local"} (first run of each test is a warm up and is ignored)`,
    );
    printBenchmarkTable(results);
    console.log(
      "Times are client observed, so they include network latency. Atlas vs local numbers are not directly comparable, and 50 users / 500 orders says nothing about production scale.",
    );
  } catch (error) {
    console.error("Benchmark failed:", error.message);
    process.exitCode = 1;
  } finally {
    // safety cleanup in case a run crashed half way
    if (users)
      await users
        .deleteMany({ customerCode: { $regex: "^BENCH-" } })
        .catch(() => {});
    await closeDB();
  }
}
benchmark();

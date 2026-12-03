import { connectDB, closeDB } from "../config/database.js";
// walks the plan tree and collects stage names like IXSCAN(indexName)
function collectStages(stage, names = []) {
  if (!stage) return names;
  names.push(
    stage.indexName ? `${stage.stage}(${stage.indexName})` : stage.stage,
  );
  if (stage.inputStage) collectStages(stage.inputStage, names);
  if (stage.inputStages)
    stage.inputStages.forEach((child) => collectStages(child, names));
  return names;
}

async function runExplain(collection, filter, sort, hint) {
  let cursor = collection.find(filter);
  if (sort) cursor = cursor.sort(sort);
  if (hint) cursor = cursor.hint(hint);
  const explainResult = await cursor.explain("executionStats");
  const stats = explainResult.executionStats;
  const winningPlan = explainResult.queryPlanner.winningPlan;
  // newer servers wrap the plan inside queryPlan
  const plan = winningPlan.queryPlan || winningPlan;
  return {
    plan: collectStages(plan).join(" -> "),
    executionTimeMillis: stats.executionTimeMillis,
    totalDocsExamined: stats.totalDocsExamined,
    totalKeysExamined: stats.totalKeysExamined,
    nReturned: stats.nReturned,
  };
}

const tests = [
  {
    label: "Users in Erode (multikey on addresses.city)",
    collection: "users",
    filter: { "addresses.city": "Erode" },
  },
  {
    label: "Active gold users (compound status+tier)",
    collection: "users",
    filter: { "account.status": "active", "account.tier": "gold" },
  },
  {
    label: "Orders of one customer, newest first",
    collection: "orders",
    filter: { customerCode: "CUS-0001" },
    sort: { createdAt: -1 },
  },
  {
    label: "Orders with electronics items",
    collection: "orders",
    filter: { "items.category": "electronics" },
  },
  {
    label: "Paid orders above 5000",
    collection: "orders",
    filter: { "payment.status": "paid", "pricing.total": { $gt: 5000 } },
  },
];

async function explainQueries() {
  try {
    const db = await connectDB();
    for (const test of tests) {
      const collection = db.collection(test.collection);
      console.log(`\n=== ${test.label} ===`);
      // $natural:1 forces a collection scan, so this is the "without index" case
      console.log("Without index (forced COLLSCAN):");
      console.table([
        await runExplain(collection, test.filter, test.sort, { $natural: 1 }),
      ]);
      console.log("Normal plan chosen by MongoDB:");
      console.table([await runExplain(collection, test.filter, test.sort)]);
    }
    console.log(
      "\nIf both plans show COLLSCAN, run npm run indexes first. Good plan = docsExamined close to nReturned.",
    );
  } catch (error) {
    console.error("Explain failed:", error.message);
    process.exitCode = 1;
  } finally {
    await closeDB();
  }
}

explainQueries();

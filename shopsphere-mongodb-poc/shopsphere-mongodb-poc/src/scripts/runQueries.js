import { connectDB, closeDB } from "../config/database.js";
import {
  getCustomerSegmentationPipeline,
  getMonthlyRevenuePipeline,
  getCategoryAnalyticsPipeline,
  getCustomerLifetimeValuePipeline,
  getRegionalSalesPipeline,
  getAdminDashboardPipeline,
} from "../queries/analyticsQueries.js";
const queryList = [
  {
    title: "A. Customer segmentation",
    collection: "users",
    pipeline: getCustomerSegmentationPipeline(),
  },
  {
    title: "B. Monthly revenue",
    collection: "orders",
    pipeline: getMonthlyRevenuePipeline(),
  },
  {
    title: "C. Product category analytics",
    collection: "orders",
    pipeline: getCategoryAnalyticsPipeline(),
  },
  {
    title: "D. Customer lifetime value",
    collection: "orders",
    pipeline: getCustomerLifetimeValuePipeline(),
  },
  {
    title: "E. Regional sales",
    collection: "orders",
    pipeline: getRegionalSalesPipeline(),
  },
  {
    title: "F. Admin dashboard ($facet)",
    collection: "orders",
    pipeline: getAdminDashboardPipeline(),
  },
];
// runs the pipeline cut after each stage and counts documents, shows how data flows
async function showStageFlow(collection, pipeline) {
  for (let i = 0; i < pipeline.length; i++) {
    const stageName = Object.keys(pipeline[i])[0];
    const counted = await collection
      .aggregate([...pipeline.slice(0, i + 1), { $count: "documents" }])
      .toArray();
    console.log(
      `   stage ${i + 1} ${stageName.padEnd(8)} -> ${counted.length ? counted[0].documents : 0} document(s)`,
    );
  }
}
async function runQueries() {
  try {
    const db = await connectDB();
    for (const query of queryList) {
      console.log(`\n=== ${query.title} ===`);
      const collection = db.collection(query.collection);
      await showStageFlow(collection, query.pipeline);
      const results = await collection.aggregate(query.pipeline).toArray();
      console.dir(results, { depth: null });
    }
  } catch (error) {
    console.error("Running queries failed:", error.message);
    process.exitCode = 1;
  } finally {
    await closeDB();
  }
}
runQueries();

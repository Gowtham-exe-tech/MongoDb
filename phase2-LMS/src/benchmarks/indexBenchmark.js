import { connectDatabase, disconnectDatabase } from "../config/database.js";
import Course from "../models/Course.js";

try {
  await connectDatabase();

  const explanation = await Course.find({
    category: "Database",
    level: "advanced",
    status: "published"
  }).explain("executionStats");

  console.log({
    winningPlan: explanation.queryPlanner.winningPlan,
    totalKeysExamined: explanation.executionStats.totalKeysExamined,
    totalDocsExamined: explanation.executionStats.totalDocsExamined,
    executionTimeMillis: explanation.executionStats.executionTimeMillis
  });
} finally {
  await disconnectDatabase();
}

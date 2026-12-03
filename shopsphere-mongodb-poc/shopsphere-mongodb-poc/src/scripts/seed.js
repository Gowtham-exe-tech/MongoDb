import { connectDB, closeDB } from "../config/database.js";
import { generateUsers, generateOrders } from "../data/generateData.js";

// upsert = update if the stable key exists, insert if it does not
function buildUpsertOps(documents, keyField) {
  return documents.map((document) => ({
    updateOne: {
      filter: { [keyField]: document[keyField] },
      update: { $set: document },
      upsert: true,
    },
  }));
}
async function seed() {
  try {
    const db = await connectDB();
    const users = generateUsers(50);
    const orders = generateOrders(users, 500);
    // ordered:false so one bad op does not stop the rest
    const userResult = await db
      .collection("users")
      .bulkWrite(buildUpsertOps(users, "customerCode"), { ordered: false });

    const orderResult = await db
      .collection("orders")
      .bulkWrite(buildUpsertOps(orders, "orderNumber"), { ordered: false });
    console.log(
      `users  -> inserted: ${userResult.upsertedCount}, matched: ${userResult.matchedCount}, modified: ${userResult.modifiedCount}`,
    );
    console.log(
      `orders -> inserted: ${orderResult.upsertedCount}, matched: ${orderResult.matchedCount}, modified: ${orderResult.modifiedCount}`,
    );
    console.log(
      "Totals now:",
      await db.collection("users").countDocuments(),
      "users,",
      await db.collection("orders").countDocuments(),
      "orders",
    );
  } catch (error) {
    console.error("Seed failed:", error.message);
    process.exitCode = 1;
  } finally {
    await closeDB();
  }
}
seed();

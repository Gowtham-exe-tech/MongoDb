import { connectDB, closeDB } from "../config/database.js";
// each row is [collection, keys, options]
const indexDefinitions = [
  ["users", { customerCode: 1 }, { unique: true, name: "customerCode_unique" }],
  ["users", { email: 1 }, { unique: true, name: "email_unique" }],
  [
    "users",
    { "account.status": 1, "account.tier": 1 },
    { name: "status_tier" },
  ],
  ["users", { "addresses.city": 1 }, { name: "address_city_multikey" }],
  [
    "users",
    { "preferences.preferredCategories": 1 },
    { name: "preferred_categories_multikey" },
  ],
  ["orders", { orderNumber: 1 }, { unique: true, name: "orderNumber_unique" }],
  [
    "orders",
    { customerCode: 1, createdAt: -1 },
    { name: "customer_createdAt" },
  ],
  ["orders", { status: 1, createdAt: -1 }, { name: "status_createdAt" }],
  [
    "orders",
    { "items.category": 1, createdAt: -1 },
    { name: "itemCategory_createdAt" },
  ],
  [
    "orders",
    { "payment.status": 1, "pricing.total": 1 },
    { name: "paymentStatus_total" },
  ],
];
async function createIndexes() {
  try {
    const db = await connectDB();
    // createIndex does nothing if the same index already exists
    for (const [collectionName, keys, options] of indexDefinitions) {
      const indexName = await db
        .collection(collectionName)
        .createIndex(keys, options);
      console.log(`${collectionName}: ${indexName}`);
    }
    for (const collectionName of ["users", "orders"]) {
      console.log(`\nIndexes on ${collectionName}:`);
      const indexes = await db.collection(collectionName).indexes();
      indexes.forEach((index) =>
        console.log(
          ` - ${index.name} ${JSON.stringify(index.key)}${index.unique ? " (unique)" : ""}`,
        ),
      );
    }
  } catch (error) {
    console.error("Index creation failed:", error.message);
    process.exitCode = 1;
  } finally {
    await closeDB();
  }
}
createIndexes();

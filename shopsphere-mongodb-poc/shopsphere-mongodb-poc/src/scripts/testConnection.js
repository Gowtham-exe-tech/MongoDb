import { connectDB, closeDB } from "../config/database.js";
async function testConnection() {
  try {
    const db = await connectDB();
    const collections = await db.listCollections().toArray();
    console.log("Collections found:", collections.length);
  } catch (error) {
    console.error("Connection test failed:", error.message);
    process.exitCode = 1;
  } finally {
    await closeDB();
  }
}
testConnection();

import { MongoClient } from "mongodb";
// nothing listens on 27018, so this fails on purpose (real service is untouched)
async function simulateFailure() {
  const badClient = new MongoClient("mongodb://127.0.0.1:27018", {
    serverSelectionTimeoutMS: 2000,
    connectTimeoutMS: 2000,
  });
  const startTime = Date.now();
  try {
    await badClient.connect();
    await badClient.db("shopsphere_poc").command({ ping: 1 });
    console.log("Unexpected: connected, is something running on port 27018?");
  } catch (error) {
    console.log(`Expected failure after ${Date.now() - startTime} ms`);
    console.log("Error type:", error.name);
    console.log("Message:", error.message);
    console.log(
      "An app should return a clear 503 or retry later instead of crashing or hanging.",
    );
  } finally {
    // close even after a failed connect
    await badClient.close().catch(() => {});
    console.log("Temporary client closed");
  }
}
simulateFailure();

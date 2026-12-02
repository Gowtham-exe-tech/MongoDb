import { MongoClient } from "mongodb";
import dotenv from "dotenv";

dotenv.config();
// kept outside the functions so every script reuses one client
let client = null;
let db = null;

// picks the uri from DB_ENV (local or atlas)
function getConnectionUri() {
  const dbEnv = process.env.DB_ENV || "local";
  if (dbEnv === "atlas") {
    if (!process.env.MONGODB_ATLAS_URI) throw new Error("DB_ENV is atlas but MONGODB_ATLAS_URI is empty in .env");
    return process.env.MONGODB_ATLAS_URI;
  }
  if (dbEnv === "local") return process.env.MONGODB_LOCAL_URI || "mongodb://127.0.0.1:27017";
  throw new Error(`DB_ENV must be "local" or "atlas", got "${dbEnv}"`);
}

export async function connectDB() {
  // already connected so give back the same db
  if (db) return db;
  const uri = getConnectionUri();
  const dbName = process.env.DB_NAME || "shopsphere_poc";
  const options = { serverSelectionTimeoutMS: Number(process.env.SERVER_SELECTION_TIMEOUT_MS) || 5000, connectTimeoutMS: Number(process.env.CONNECT_TIMEOUT_MS) || 10000, maxPoolSize: Number(process.env.MAX_POOL_SIZE) || 20 };
  const newClient = new MongoClient(uri, options);
  try {
    await newClient.connect();
    // ping proves the server really answers
    await newClient.db(dbName).command({ ping: 1 });
  } catch (error) {
    // close the half open client or the script never exits
    await newClient.close().catch(() => {});
    throw new Error(`Could not connect to MongoDB (${process.env.DB_ENV || "local"}): ${error.message}`);
  }
  client = newClient;
  db = client.db(dbName);
  console.log(`Connected to ${process.env.DB_ENV || "local"} database "${dbName}"`);
  return db;
}

export async function closeDB() {
  if (client) {
    await client.close();
    client = null;
    db = null;
    console.log("Connection closed");
  }
}

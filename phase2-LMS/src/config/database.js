import mongoose from "mongoose";
import { config } from "./env.js";

export async function connectDatabase() {
  mongoose.set("strictQuery", true);

  await mongoose.connect(config.mongoUri);

  console.log("MongoDB Connected Successfully");
  console.log(`Environment: ${config.dbEnv}`);
  console.log(`Database: ${mongoose.connection.name}`);
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
}

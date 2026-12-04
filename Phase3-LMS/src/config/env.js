import dotenv from "dotenv";

dotenv.config();

const requiredVariables = [
  "PORT",
  "DB_ENV",
  "LOCAL_MONGODB_URI",
  "ATLAS_MONGODB_URI"
];

for (const variable of requiredVariables) {
  if (!process.env[variable]) {
    throw new Error(`Missing required environment variable: ${variable}`);
  }
}

if (!["local", "atlas"].includes(process.env.DB_ENV)) {
  throw new Error('DB_ENV must be either "local" or "atlas".');
}

export const config = {
  port: Number(process.env.PORT),
  nodeEnv: process.env.NODE_ENV || "development",
  dbEnv: process.env.DB_ENV,
  mongoUri:
    process.env.DB_ENV === "atlas"
      ? process.env.ATLAS_MONGODB_URI
      : process.env.LOCAL_MONGODB_URI
};

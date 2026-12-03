import dotenv from "dotenv";

dotenv.config();

const requiredVariables = ["PORT", "DB_ENV", "LOCAL_MONGODB_URI", "ATLAS_MONGODB_URI"];

for (const variable of requiredVariables) {
    if(!process.env[variable]) {
        throw new Error(`Missing environment variable: ${variable}`);
    }
}

if (!["local","atlas"].includes(process.env.DB_ENV)){
    throw new Error("DB must be either local or atlas");
}


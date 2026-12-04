import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

export async function connectDb() {
    const environment = process.env.DB_ENV;

    // Select the database URI based on the environment
    const databaseUris = {
        local: process.env.LOCAL_MONGODB_URI,
        atlas: process.env.ATLAS_MONGODB_URI
    };

    const uri = databaseUris[environment];

    if (!uri) {
        throw new Error("MongoDB URI is missing or environment is invalid");
    }

    try {
        // Connect to the selected MongoDB database
        await mongoose.connect(uri, {
            serverSelectionTimeoutMS: 5000
        });

        console.log(`Connected to MongoDB (${environment})`);
        console.log("Database:", mongoose.connection.name);

        return mongoose.connection;

    } catch (error) {
        console.error("MongoDB connection failed:", error.message);
        throw error;
    }
}

export async function disconnectDb() {
    await mongoose.disconnect();
    console.log("MongoDB disconnected");
}

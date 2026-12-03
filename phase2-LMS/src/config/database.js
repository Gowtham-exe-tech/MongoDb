import "./env.js";
import mongoose from "mongoose";

const connectDatabase = async () => {

  try {

    let databaseURI;

    // Select the database based on the environment
    switch (process.env.DB_ENV) {

      case "local":
        databaseURI = process.env.LOCAL_MONGODB_URI;
        break;

      case "atlas":
        databaseURI = process.env.ATLAS_MONGODB_URI;
        break;

      default:
        throw new Error("Invalid database environment");
    }

    const connection = await mongoose.connect(databaseURI, {
      serverSelectionTimeoutMS: 10000
    });

    console.log("MongoDB Connected Successfully");
    console.log(`Environment: ${process.env.DB_ENV}`);
    console.log(`Database: ${connection.connection.name}`);

    return connection;
    
  } catch (error) {
    console.error("MongoDB Connection Failed:", error.message);
    throw error;
  }
};

export default connectDatabase;
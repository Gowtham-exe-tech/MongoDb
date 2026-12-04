import mongoose from "mongoose";
import { connectDb } from "../config/database.js";

async function testConnection(){
    try {
        await connectDb();

        console.log(`connection state: ${mongoose.connection.readyState}`);

        if(mongoose.connection.readyState === 1) {
            console.log(`Database switching: PASSED`);
        }
    }catch(error) {
        console.error(`switching database: FAILED`);
    
    }finally {
        await mongoose.disconnect();
    }
}

testConnection();
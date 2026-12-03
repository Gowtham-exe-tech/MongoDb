import express from "express";
import connectDatabase from "./config/database.js";

const app = express();

app.use(express.json());

app.get("/health", (req,res) => {
    res.status(200).json({
        success: true,
        message: "App is running",
        environment: process.env.DB_ENV
    });
});

const startServer = async () => {
    try {
        await connectDatabase();

        const PORT  = process.env.Port || 5000;

        app.listen(PORT, () => {
            console.log(`Server is running at port ${PORT}`);
        });
    
    }catch(error) {
        console.error(`Application startup failed`);
        process.exit(1);
    }

};

startServer();
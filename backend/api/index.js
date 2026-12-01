import mongoose from "mongoose";
import dotenv from "dotenv";
import app from "../src/app.js";

dotenv.config();

let isConnected = false;

const connectDB = async () => {
  if (isConnected || mongoose.connection.readyState >= 1) {
    return;
  }

  const mongodb_url = process.env.MONGODB_URL;
  if (!mongodb_url) {
    throw new Error("MONGODB_URL is missing in environment variables");
  }

  try {
    await mongoose.connect(mongodb_url);
    isConnected = true;
    console.log("MongoDB connected for Vercel serverless");
  } catch (err) {
    console.error("MongoDB connection error:", err.message);
    throw err;
  }
};

export default async function handler(req, res) {
  try {
    await connectDB();
    return app(req, res);
  } catch (error) {
    console.error("Handler error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
}

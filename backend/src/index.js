import mongoose from "mongoose";
import server from "./app.js";
import dotenv from "dotenv";

dotenv.config();

const mongodb_url = process.env.MONGODB_URL;
const port = process.env.PORT || 4000;

if (!mongodb_url) {
  throw new Error("MONGODB_URL is missing in .env");
}

const startServer = async () => {
  try {
    await mongoose.connect(mongodb_url);

    console.log("MongoDB connected successfully");

    server.listen(port, () => {
      console.log(`Server is running on port ${port}`);
    });
  } catch (error) {
    console.error("Server startup error:", error.message);
    process.exit(1);
  }
};

startServer();
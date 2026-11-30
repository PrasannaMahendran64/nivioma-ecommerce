
import express from "express";
import http from "http";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import router from "./Routers/routes.js";

const app = express();

// Resolve current directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static product images
app.use(
  "/uploads",
  express.static(path.resolve(__dirname, "../uploads"))
);

// API Routes
app.use("/api", router);

// Health check
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Nivioma API is running",
  });
});

// Create HTTP server
const server = http.createServer(app);

export default server;

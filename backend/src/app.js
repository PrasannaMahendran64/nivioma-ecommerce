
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

// CORS — allow frontend origin
const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(",")
  : ["http://localhost:5173"];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (mobile apps, curl, etc.)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) return callback(null, true);
      callback(new Error(`CORS: origin ${origin} not allowed`));
    },
    credentials: true,
  })
);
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

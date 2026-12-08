
import express from "express";
import http from "http";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import router from "./Routers/routes.js";
import adminRoutes from "./Routers/adminRoutes.js";
import adminCustomerRouter from "./Routers/adminCustomerRouter.js";
import dashboardRoutes from "./Routers/dashboardRoutes.js";
import reviewRouter from "./Routers/reviewRouter.js";
import adminSettingRouter from "./Routers/adminSettingRouter.js";

const app = express();

// Resolve current directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// CORS — allow frontend origin
const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(",")
  : ["http://localhost:5173", "https://nivioma-ecommerce.vercel.app"];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (mobile apps, curl, etc.)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin) || origin.endsWith(".vercel.app")) return callback(null, true);
      callback(null, true);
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

app.use("/api/admin", adminRoutes); // Admin routes

app.use("/api/admin/dashboard", dashboardRoutes);

app.use("/api/admin/customers", adminCustomerRouter);

app.use("/api/reviews", reviewRouter);

app.use("/api/admin/settings", adminSettingRouter);
  
// Health check
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Nivioma API is running",
  });
});

export default app;

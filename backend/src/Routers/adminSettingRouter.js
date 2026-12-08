
import express from "express";

import {
  getSettings,
  updateSettings,
} from "../Controllers/settingController.js";

import { protectAdmin } from "../Middleware/adminAuth.js";

const router = express.Router();

// Get settings
router.get("/", protectAdmin, getSettings);

// Update settings
router.put("/", protectAdmin, updateSettings);

export default router;

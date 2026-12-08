
import express from "express";

import {
  getAllCustomers,
  getCustomerById,
  updateCustomerStatus,
} from "../Controllers/customerController.js";

import { protectAdmin } from "../Middleware/adminAuth.js";

const router = express.Router();

router.get("/", protectAdmin, getAllCustomers);
router.get("/:customerId", protectAdmin, getCustomerById);
router.put("/:customerId/status", protectAdmin, updateCustomerStatus);

export default router;

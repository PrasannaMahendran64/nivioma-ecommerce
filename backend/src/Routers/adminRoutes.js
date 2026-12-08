import express from "express";


import {
  adminLogin,
  getAdminProfile,
} from "../Controllers/adminController.js";

import {
  protectAdmin,
} from "../Middleware/adminAuth.js";


const adminrouter = express.Router();



//Admin Routes

adminrouter.post("/login", adminLogin);

adminrouter.get("/me", protectAdmin, getAdminProfile);

export default adminrouter;
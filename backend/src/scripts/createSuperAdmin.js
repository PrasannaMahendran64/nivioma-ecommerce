
import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcrypt";

import Admin from "../Models/adminModel.js";

dotenv.config();

const createSuperAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URL);

    console.log("MongoDB connected");

    const email = process.env.SUPER_ADMIN_EMAIL
      ?.toLowerCase()
      .trim();

    const password = process.env.SUPER_ADMIN_PASSWORD;

    const name =
      process.env.SUPER_ADMIN_NAME || "Nivioma Super Admin";

    if (!email || !password) {
      throw new Error("Admin email or password missing in .env");
    }

    if (password.length < 12) {
      throw new Error("Password must contain at least 12 characters");
    }

    // Check existing admin
    const existingAdmin = await Admin.findOne({ email });

    if (existingAdmin) {
      console.log("Admin already exists!");
      console.log("Email:", existingAdmin.email);
      console.log("Role:", existingAdmin.role);
      return;
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create Super Admin
    const admin = await Admin.create({
      name,
      email,
      password: hashedPassword,
      role: "superadmin",
      permissions: ["all"],
      isActive: true,
    });

    console.log("Super Admin created successfully!");
    console.log("Name:", admin.name);
    console.log("Email:", admin.email);
    console.log("Role:", admin.role);

  } catch (error) {
    console.error("Super Admin creation error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

createSuperAdmin();

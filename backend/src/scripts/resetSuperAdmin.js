
import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import Admin from "../Models/adminModel.js";

dotenv.config();

const resetSuperAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URL);

    const email = process.env.SUPER_ADMIN_EMAIL
      ?.toLowerCase()
      .trim();

    const password = process.env.SUPER_ADMIN_PASSWORD;

    if (!email || !password) {
      throw new Error("Email or password missing in .env");
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const admin = await Admin.findOneAndUpdate(
      { email },
      {
        $set: {
          password: hashedPassword,
          isActive: true,
        },
      },
      { new: true }
    );

    if (!admin) {
      console.log("Admin not found. Create Super Admin first.");
      return;
    }

    console.log("Super Admin password reset successfully!");
    console.log("Email:", admin.email);
    console.log("Role:", admin.role);

  } catch (error) {
    console.error("Error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

resetSuperAdmin();


import jwt from "jsonwebtoken";
import Admin from "../Models/adminModel.js";

export const protectAdmin = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Admin authentication required",
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    const admin = await Admin.findById(decoded.id)
      .select("_id role isActive permissions");

    if (!admin || !admin.isActive) {
      return res.status(401).json({
        success: false,
        message: "Admin account is invalid or inactive",
      });
    }

    req.admin = {
      id: admin._id.toString(),
      role: admin.role,
      permissions: admin.permissions,
    };

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired admin token",
    });
  }
};

// SUPER ADMIN ONLY
export const superAdminOnly = (req, res, next) => {
  if (req.admin?.role !== "superadmin") {
    return res.status(403).json({
      success: false,
      message: "Super Admin access required",
    });
  }

  next();
};

// CHECK INDIVIDUAL PERMISSIONS
export const requirePermission = (permission) => {
  return (req, res, next) => {
    if (
      req.admin?.role === "superadmin" ||
      req.admin?.permissions?.includes(permission)
    ) {
      return next();
    }

    return res.status(403).json({
      success: false,
      message: "You do not have permission",
    });
  };
};

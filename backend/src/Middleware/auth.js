
import jwt from "jsonwebtoken";
import UserModel from "../Models/authModel.js";

const AuthMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    // Check authorization header
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Authorization token required",
      });
    }

    // Extract token
    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        message: "Token is missing",
      });
    }

    // Verify JWT
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Extract user ID from token
    const userId = decoded.id || decoded._id || decoded.userId;

    if (!userId) {
      return res.status(401).json({
        message: "User ID missing from token",
      });
    }

    // Find user in database
    const user = await UserModel.findById(userId).select("-password");

    if (!user) {
      return res.status(401).json({
        message: "User not found",
      });
    }

    // Check active status
    if (user.isActive === false) {
      return res.status(403).json({
        message: "Account is disabled",
      });
    }

    // Set authenticated user
    req.user = user;

    // Explicitly ensure ID is available
    req.user.id = user._id.toString();

    next();
  } catch (error) {
    console.error("Authentication error:", error.message);

    return res.status(401).json({
      message:
        error.name === "TokenExpiredError"
          ? "Session expired. Please login again."
          : "Invalid authentication token",
    });
  }
};

export default AuthMiddleware;

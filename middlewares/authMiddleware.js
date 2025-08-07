import JWT from "jsonwebtoken";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

/**
 * Authentication middleware to protect routes
 * Verifies JWT token from Authorization header
 */
export const requireSignIn = async (req, res, next) => {
  try {
    // Check if authorization header exists
    if (!req.headers.authorization) {
      return res.status(401).json({
        success: false,
        message: "Authorization header missing",
      });
    }

    // Extract token from "Bearer <token>"
    const token = req.headers.authorization.replace("Bearer ", "");

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "No token provided",
      });
    }

    // Verify token
    const decoded = JWT.verify(token, process.env.JWT_SECRET);

    // Attach user to request object
    req.user = decoded;
    next();
  } catch (error) {
    console.error("JWT Verification Error:", error);

    let errorMessage = "Authentication failed";
    let statusCode = 401;

    if (error.name === "TokenExpiredError") {
      errorMessage = "Token expired";
    } else if (error.name === "JsonWebTokenError") {
      errorMessage = "Invalid token";
    } else if (error.name === "NotBeforeError") {
      errorMessage = "Token not active";
    }

    return res.status(statusCode).json({
      success: false,
      message: errorMessage,
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};

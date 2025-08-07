import express from "express";
import {
  dashboard,
  forgotPasswordController,
  loginController,
  logoutController,
  registerController,
  resendOtp,
  resetPasswordController,
  verifyOtp,
} from "../controllers/authController.js";
import { requireSignIn } from "../middlewares/authMiddleware.js";

// Instead of defining all routes in your main app.js (or server.js), you can split routes into separate files like this authRoutes.js
const router = express.Router();

// Register - POST
router.post("/register", registerController);
router.post("/verify-otp", verifyOtp);
router.post("/resend-otp", resendOtp);
router.post("/login", loginController);
router.post("/forgot-password", forgotPasswordController);
router.post("/reset-password", resetPasswordController);
router.get("/dashboard", requireSignIn, dashboard);
router.post("/logout", logoutController);

export default router;

import { comparePassword, hashPassword } from "../helpers/authHelper.js";
import userModel from "../model/userModel.js";
import { generateOtp, transporter } from "../utils/sendEmail.js";
import JWT from "jsonwebtoken";
import dotenv from "dotenv";
import TokenBlacklist from "../model/tokenBlacklistModel.js";

// Load environment variables FIRST
dotenv.config();

// post - register
export const registerController = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // validation
    if (!name || !email || !password) {
      return res.status(400).send({
        success: false,
        message: "All fields are required",
      });
    }

    // Check if user already exists
    const existingUser = await userModel.findOne({ email });
    if (existingUser) {
      return res.status(400).send({
        success: false,
        message: "Already registered. Please login.",
      });
    }

    // Generate OTP (fixed function call)
    const otp = generateOtp();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes expiry

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Save user
    const user = await new userModel({
      name,
      email,
      password: hashedPassword,
      otp,
      otpExpiry, // Fixed typo from optExpiry
    }).save();

    // Send OTP email
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "OTP Verification",
      html: `
      <p>Your OTP for registration is: <strong>${otp}</strong></p>
      <p>This OTP will expire in 10 minutes.</p>
    `,
    });

    res.status(201).send({
      success: true,
      message: "User registered successfully. Please verify OTP.",
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        isVerified: user.isVerified,
      },
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).send({
      success: false,
      message: "Error in registration",
      error: error.message,
    });
  }
};

// Verify OTP
export const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    // Validation
    const user = await userModel.findOne({ email });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.isVerified) {
      return res.status(400).json({
        success: false,
        message: "User already verified",
      });
    }

    if (user.otp !== otp || user.otpExpiry < new Date()) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired OTP",
      });
    }

    // Mark as verified
    user.isVerified = true;
    user.otp = undefined;
    user.otpExpiry = undefined;
    await user.save();

    res.status(200).json({
      success: true,
      message: "Email verified successfully. You can now login.",
    });
  } catch (error) {
    console.error("OTP verification error:", error);
    res.status(500).json({
      success: false,
      message: "Error verifying OTP",
      error: error.message,
    });
  }
};

// Resend OTP
export const resendOtp = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await userModel.findOne({ email });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.isVerified) {
      return res.status(400).json({
        success: false,
        message: "User already verified",
      });
    }

    // Generate new OTP
    const otp = generateOtp();
    user.otp = otp;
    user.otpExpiry = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    // Send new OTP
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "New OTP Verification",
      html: `
        <p>Your new OTP is: <strong>${otp}</strong></p>
        <p>This OTP will expire in 10 minutes.</p>
      `,
    });

    res.status(200).json({
      success: true,
      message: "OTP resent successfully",
    });
  } catch (error) {
    console.error("Resend OTP error:", error);
    res.status(500).json({
      success: false,
      message: "Error resending OTP",
      error: error.message,
    });
  }
};

//  login -------------------------------
export const loginController = async (req, res) => {
  try {
    const { email, password } = req.body;
    // Validation
    if (!email || !password) {
      return res.status(400).send({
        success: false,
        message: "Email and password are required",
      });
    }

    // Check user exists
    const user = await userModel.findOne({ email });
    if (!user) {
      return res.status(404).send({
        success: false,
        message: "Email not registered",
      });
    }

    // Compare password
    const match = await comparePassword(password, user.password);
    if (!match) {
      return res.status(401).send({
        success: false,
        message: "Invalid password",
      });
    }

    // Check verification status
    if (!user.isVerified) {
      return res.status(403).send({
        success: false,
        message: "Email not verified. Please verify your OTP.",
      });
    }

    // Generate JWT token
    const token = JWT.sign({ _id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    // Return user data (excluding sensitive info)
    const userData = {
      _id: user._id,
      name: user.name,
      email: user.email,
      isVerified: user.isVerified,
    };

    res.status(200).send({
      success: true,
      message: "Login successful",
      user: userData,
      token,
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).send({
      success: false,
      message: "Error in login",
      error: error.message,
    });
  }
};

// forgot password controller
export const forgotPasswordController = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email)
      return res
        .status(400)
        .send({ success: false, message: "Email is required" });

    const user = await userModel.findOne({ email });
    if (!user)
      return res
        .status(404)
        .send({ success: false, message: "User not found" });

    const otp = generateOtp();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000);

    user.otp = otp;
    user.otpExpiry = otpExpires;
    await user.save();

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Reset Your Password - OTP",
      html: `<p>Your OTP for resetting password is: <strong>${otp}</strong></p><p>This OTP will expire in 10 minutes.</p>`,
    });

    res.status(200).send({ success: true, message: "OTP sent to email" });
  } catch (error) {
    console.error("Forgot Password Error:", error);
    res.status(500).send({
      success: false,
      message: "Error in forgot password",
      error: error.message,
    });
  }
};

// reset password controller
export const resetPasswordController = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    if (!email || !otp || !newPassword) {
      return res
        .status(400)
        .send({ success: false, message: "All fields are required" });
    }

    const user = await userModel.findOne({ email });
    if (!user || user.otp !== otp || Date.now() > user.otpExpiry) {
      return res
        .status(400)
        .send({ success: false, message: "Invalid or expired OTP" });
    }

    const hashedPassword = await hashPassword(newPassword);
    user.password = hashedPassword;
    user.otp = null;
    user.otpExpiry = null;

    await user.save();

    res
      .status(200)
      .send({ success: true, message: "Password reset successfully" });
  } catch (error) {
    console.error("Reset Password Error:", error);
    res.status(500).send({
      success: false,
      message: "Error in resetting password",
      error: error.message,
    });
  }
};

// Dashboard (protected route)
export const dashboard = async (req, res) => {
  try {
    // The user is available in req.user after JWT verification
    const user = await userModel
      .findById(req.user._id)
      .select("-password -otp -otpExpiry");

    res.status(200).json({
      success: true,
      message: `Welcome to the dashboard, ${user.name}`,
      user,
    });
  } catch (error) {
    console.error("Dashboard error:", error);
    res.status(500).json({
      success: false,
      message: "Error accessing dashboard",
      error: error.message,
    });
  }
};

// logout controller
export const logoutController = async (req, res) => {
  try {
    // 1. Get token from Authorization header
    const token = req.headers.authorization?.replace("Bearer ", "");
    if (!token) {
      return res.status(400).json({
        success: false,
        message: "No token provided",
      });
    }

    // Check if token is already blacklisted
    const existingBlacklist = await TokenBlacklist.findOne({ token });
    if (existingBlacklist) {
      return res.status(200).json({
        success: true,
        message: "Already logged out",
      });
    }

    // Decode token to get expiration
    const decoded = JWT.decode(token);
    if (!decoded || !decoded.exp) {
      return res.status(400).json({
        success: false,
        message: "Invalid token",
      });
    }

    // Add token to blacklist
    await TokenBlacklist.create({
      token,
      expiresAt: new Date(decoded.exp * 1000),
      userId: decoded._id,
    });

    res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    console.error("Logout error:", error);

    // Handle duplicate key error specifically
    if (error.code === 11000) {
      return res.status(200).json({
        success: true,
        message: "Already logged out",
      });
    }

    res.status(500).json({
      success: false,
      message: "Logout failed",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};

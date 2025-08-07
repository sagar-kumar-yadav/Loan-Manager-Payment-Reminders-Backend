import nodemailer from "nodemailer";
import crypto from "crypto";
import dotenv from "dotenv";

// Load environment variables FIRST
dotenv.config();

export const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Generate OTP
export const generateOtp = () => {
  return crypto.randomInt(100000, 999999).toString();
};
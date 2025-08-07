import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import smsRoutes from "./routes/smsRoutes.js";
import cors from "cors";
import morgan from "morgan";

// configure env
dotenv.config({ path: ".env" });

// database config
connectDB();

// middleware
const app = express();
const allowedOrigins = [
  "http://localhost:5173",
  "https://loan-manager-payment-reminders.netlify.app/",
];
app.use(
  cors({
    origin: allowedOrigins,
  })
);
app.use(express.json());
app.use(morgan("dev"));

// routes
app.use("/api/auth", authRoutes);
app.use("/api/sms", smsRoutes); // Assuming you have sms routes in authRoutes, otherwise import smsRoutes

// rest api
app.get("/", (req, res) => {
  res.send("<h1>Welcome to expense-tracker app</h1>");
});

// PORT
const PORT = process.env.PORT || 8080;

// run listen
app.listen(PORT, () => {
  console.log(`Server running on ${PORT}`);
});

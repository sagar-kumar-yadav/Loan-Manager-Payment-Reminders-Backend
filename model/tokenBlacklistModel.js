import mongoose from "mongoose";

const tokenBlacklistSchema = new mongoose.Schema(
  {
    token: {
      type: String,
      required: true,
      unique: true,
    },
    expiresAt: {
      type: Date,
      required: true,
      index: { expires: 0 }, // Auto-delete when expiresAt passes
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users", // Reference to your users collection
      required: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model("TokenBlacklist", tokenBlacklistSchema);

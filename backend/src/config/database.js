import mongoose from "mongoose";

const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://localhost:27017/data-processing";

export function connectDB() {
  return mongoose
    .connect(MONGODB_URI)
    .then(() => {
      console.log("✓ MongoDB connected:", MONGODB_URI);
    })
    .catch((error) => {
      console.error("✗ MongoDB connection error:", error.message);
      process.exit(1);
    });
}

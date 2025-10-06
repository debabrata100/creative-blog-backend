// src/config/env.ts
import dotenv from "dotenv";
import path from "path";

// Load .env file from project root
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

// Type-safe environment variables
export const ENV = {
  PORT: process.env.PORT || "4000",
  DATABASE_URL: process.env.DATABASE_URL || "",
  JWT_SECRET: process.env.JWT_SECRET || "",
  FRONTEND_URL: process.env.FRONTEND_URL || "",
  REDIS_URL: process.env.REDIS_URL || "",
};

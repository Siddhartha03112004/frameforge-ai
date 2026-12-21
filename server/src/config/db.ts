import mongoose from "mongoose";
import { env } from "./env.js";

export const connectDB = async () => {
  await mongoose.connect(env.MONGODB_URI, {
    serverSelectionTimeoutMS: 8000,
    maxPoolSize: 5,
    maxIdleTimeMS: 60000,
    ...(env.NODE_ENV === "production" ? { dbName: "frameforge_ai" } : {}),
  });
  return mongoose.connection;
};

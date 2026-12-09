import fs from "fs";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import { DB_NAME } from "../constants.js";

const dataDir = fileURLToPath(new URL("../../.data/db", import.meta.url));

let memoryServer;

const startMemoryServer = async () => {
  const { MongoMemoryServer } = await import("mongodb-memory-server");
  fs.mkdirSync(dataDir, { recursive: true });
  memoryServer = await MongoMemoryServer.create({
    instance: { dbPath: dataDir, storageEngine: "wiredTiger", dbName: DB_NAME },
  });
  console.log(`Started embedded MongoDB (data in ${dataDir})`);
  return memoryServer.getUri();
};

const connectDB = async () => {
  try {
    const uri = process.env.MONGODB_URI || (await startMemoryServer());
    const options = process.env.MONGODB_URI ? {} : { dbName: DB_NAME };
    const connectionInstance = await mongoose.connect(uri, options);
    console.log(`MongoDB connected! DB Host: ${connectionInstance.connection.host}`);
  } catch (error) {
    console.error("MONGODB connection FAILED:", error);
    if (process.env.VERCEL) throw error;
    process.exit(1);
  }
};

const disconnectDB = async () => {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop({ doCleanup: false });
    memoryServer = undefined;
  }
};

export default connectDB;
export { disconnectDB };

import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

let memoryServer = null;

export async function connectDb() {
  let mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    memoryServer = await MongoMemoryServer.create({
      binary: { version: "7.0.14" },
    });
    mongoUri = memoryServer.getUri("mini-crm");
    console.log("Using in-memory MongoDB for local demo");
  }

  await mongoose.connect(mongoUri);
  console.log("MongoDB connected");
}

export async function disconnectDb() {
  if (mongoose.connection.readyState) {
    await mongoose.connection.close();
  }

  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

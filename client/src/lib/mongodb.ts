import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI ?? "mongodb://localhost:27017/pixelmart";

declare global {
  var _mongoose: { conn: typeof mongoose | null; promise: Promise<typeof mongoose> } | undefined;
}

const cached = globalThis._mongoose ?? { conn: null, promise: null! };
globalThis._mongoose = cached;

/** Cached MongoDB connection for the Next.js server (Better Auth adapter). */
export async function connectMongo() {
  if (cached.conn) return cached.conn;
  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI, { autoIndex: false }).then((m) => m);
  }
  cached.conn = await cached.promise;
  return cached.conn;
}

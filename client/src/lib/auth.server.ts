import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import mongoose from "mongoose";
import { connectMongo } from "./mongodb";

export const BETTER_AUTH_SECRET =
  process.env.BETTER_AUTH_SECRET ?? "dev-secret-pixelmart-change-me-in-production";

/* eslint-disable @typescript-eslint/no-explicit-any */
let authInstance: any = null;

const googleEnabled = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

/**
 * Better Auth server instance (MongoDB adapter).
 * `additionalFields` MUST stay in sync with server/src/seed/seed.ts —
 * `role` and `isBlocked` are `input: false`, so a client can never grant itself
 * admin/seller permissions or unblock itself through the auth API.
 */
export async function getAuth() {
  if (authInstance) return authInstance;
  await connectMongo();
  const db = mongoose.connection.db!;

  authInstance = betterAuth({
    baseURL:
      process.env.NEXT_PUBLIC_APP_URL ??
      process.env.BETTER_AUTH_URL ??
      "http://localhost:3000",
    secret: BETTER_AUTH_SECRET,
    database: mongodbAdapter(db),
    session: { expiresIn: 60 * 60 * 24 * 7, updateAge: 60 * 60 * 24 },
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 6, // complexity (upper/lower) is validated on the client & mirrored in the register API check
    },
    ...(googleEnabled
      ? {
          socialProviders: {
            google: {
              clientId: process.env.GOOGLE_CLIENT_ID!,
              clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
              // Google signups always land with the Buyer role
              mapProfileToUser: () => ({ role: "buyer", isBlocked: false }),
            },
          },
        }
      : {}),
    user: {
      additionalFields: {
        role: { type: "string", defaultValue: "buyer", required: false, input: false },
        isBlocked: { type: "boolean", defaultValue: false, required: false, input: false },
        bio: { type: "string", defaultValue: "", required: false },
        phone: { type: "string", defaultValue: "", required: false },
      },
    },
    advanced: { useSecureCookies: process.env.NODE_ENV === "production" },
  });

  return authInstance;
}

export { googleEnabled };

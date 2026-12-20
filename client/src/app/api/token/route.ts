import { NextResponse } from "next/server";
import { headers } from "next/headers";
import crypto from "crypto";
import mongoose from "mongoose";
import { getAuth, BETTER_AUTH_SECRET } from "@/lib/auth.server";
import { connectMongo } from "@/lib/mongodb";

/**
 * Exchanges a Better Auth session cookie for a JWT understood by the Express API.
 *
 * Flow (Challenge 4 — documented in the README):
 *   1. Better Auth signs in through /api/auth/* and stores an httpOnly session cookie.
 *   2. This route reads that session server-side (never from client input).
 *   3. The user's role is re-read from MongoDB — not from the cookie or the client.
 *   4. A JWT (HS256, signed with BETTER_AUTH_SECRET, iss=pixelmart, aud=pixelmart-api)
 *      is returned; the client sends it as `Authorization: Bearer <jwt>`.
 *   5. Express `verifyToken` validates signature/expiry and reloads the user,
 *      so role changes and admin blocks take effect immediately.
 */
export async function GET() {
  try {
    const auth = await getAuth();
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session?.user) {
      return NextResponse.json({ success: false, message: "Not authenticated" }, { status: 401 });
    }

    const conn = await connectMongo();
    const dbUser = await conn.connection
      .collection("user")
      .findOne(
        { _id: new mongoose.Types.ObjectId(session.user.id) },
        { projection: { role: 1, isBlocked: 1, name: 1, email: 1 } }
      );

    if (!dbUser) {
      return NextResponse.json({ success: false, message: "Account not found" }, { status: 401 });
    }
    if (dbUser.isBlocked) {
      return NextResponse.json(
        { success: false, message: "Your account has been blocked by an administrator." },
        { status: 403 }
      );
    }

    const now = Math.floor(Date.now() / 1000);
    const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
    const payload = Buffer.from(
      JSON.stringify({
        sub: String(dbUser._id),
        email: dbUser.email,
        role: dbUser.role ?? "buyer",
        name: dbUser.name,
        iat: now,
        exp: now + 60 * 60 * 24 * 7,
        iss: "pixelmart",
        aud: "pixelmart-api",
      })
    ).toString("base64url");

    const signature = crypto
      .createHmac("sha256", BETTER_AUTH_SECRET)
      .update(`${header}.${payload}`)
      .digest("base64url");

    return NextResponse.json({ success: true, token: `${header}.${payload}.${signature}` });
  } catch (error) {
    console.error("[token] failed to issue JWT:", error);
    return NextResponse.json({ success: false, message: "Could not issue access token" }, { status: 500 });
  }
}

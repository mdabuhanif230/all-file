import { NextRequest } from "next/server";
import { getAuth } from "@/lib/auth.server";

/** Better Auth handler — /api/auth/* (sign-up, sign-in, social, session, …) */
export async function GET(request: NextRequest) {
  const auth = await getAuth();
  return auth.handler(request);
}

export async function POST(request: NextRequest) {
  const auth = await getAuth();
  return auth.handler(request);
}

import { NextResponse } from "next/server";
import { googleEnabled } from "@/lib/auth.server";

export function GET() {
  return NextResponse.json({ googleEnabled });
}

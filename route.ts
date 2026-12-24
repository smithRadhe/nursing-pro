import { auth } from "@/auth";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET() {
  try {
    const session = await auth();
    const user = session?.user
      ? { name: session.user.name ?? null, email: session.user.email ?? null, image: session.user.image ?? null }
      : null;
    return NextResponse.json({ user }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ user: null, error: "Unable to read the current session." }, { status: 500, headers: { "Cache-Control": "no-store" } });
  }
}

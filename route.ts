import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

async function getSignedInUser() {
  const session = await auth();
  if (!session?.user?.email) return null;
  return prisma.user.findUnique({ where: { email: session.user.email }, select: { id: true } });
}

export async function GET() {
  try {
    const user = await getSignedInUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const rows = await prisma.savedCalculation.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 100,
      select: { id: true, title: true, category: true, result: true, createdAt: true },
    });
    return NextResponse.json(rows, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Unable to load saved calculations." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const contentLength = Number(req.headers.get("content-length") ?? 0);
    if (contentLength > 20_000) return NextResponse.json({ error: "Request is too large." }, { status: 413 });
    const user = await getSignedInUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ error: "Invalid calculation." }, { status: 400 });
    }

    const data = body as Record<string, unknown>;
    if (typeof data.title !== "string" || !data.title.trim() ||
        typeof data.category !== "string" || !data.category.trim() ||
        typeof data.result !== "string" || !data.result.trim()) {
      return NextResponse.json({ error: "Title, category and result are required." }, { status: 400 });
    }
    if (!data.inputs || typeof data.inputs !== "object" || Array.isArray(data.inputs)) {
      return NextResponse.json({ error: "Calculation inputs must be an object." }, { status: 400 });
    }

    const inputEntries = Object.entries(data.inputs as Record<string, unknown>);
    if (inputEntries.length > 50 || inputEntries.some(([key, value]) =>
      !/^[a-zA-Z][a-zA-Z0-9_]{0,39}$/.test(key) || typeof value !== "number" || !Number.isFinite(value))) {
      return NextResponse.json({ error: "Calculation inputs contain invalid values." }, { status: 400 });
    }

    const row = await prisma.savedCalculation.create({
      data: {
        userId: user.id,
        title: data.title.trim().slice(0, 100),
        category: data.category.trim().slice(0, 60),
        result: data.result.trim().slice(0, 500),
        inputs: data.inputs as Prisma.InputJsonValue,
      },
      select: { id: true, title: true, category: true, result: true, createdAt: true },
    });
    return NextResponse.json(row, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Unable to save this calculation." }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const user = await getSignedInUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
    }
    if (!body || typeof body !== "object" || Array.isArray(body) ||
        typeof (body as Record<string, unknown>).id !== "string" ||
        !(body as Record<string, unknown>).id) {
      return NextResponse.json({ error: "A valid calculation ID is required." }, { status: 400 });
    }

    await prisma.savedCalculation.deleteMany({
      where: { id: (body as { id: string }).id, userId: user.id },
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Unable to delete this calculation." }, { status: 500 });
  }
}

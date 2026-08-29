import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";

export async function GET() {
  const { authorized } = await requireAdmin();
  if (!authorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const slides = await prisma.heroSlide.findMany({
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
  });
  return NextResponse.json(slides);
}

export async function POST(req: Request) {
  const { authorized } = await requireAdmin();
  if (!authorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const imageUrl =
    typeof body.imageUrl === "string" ? body.imageUrl.trim() : "";
  const title =
    typeof body.title === "string" ? body.title.trim() || null : null;
  const subtitle =
    typeof body.subtitle === "string" ? body.subtitle.trim() || null : null;
  const link =
    typeof body.link === "string" ? body.link.trim() || null : null;
  const order = Number.isFinite(Number(body.order)) ? Number(body.order) : 0;
  const active = body.active !== false;

  if (!imageUrl) {
    return NextResponse.json(
      { error: "Image URL is required" },
      { status: 400 }
    );
  }

  const slide = await prisma.heroSlide.create({
    data: { imageUrl, title, subtitle, link, order, active },
  });

  return NextResponse.json(slide, { status: 201 });
}
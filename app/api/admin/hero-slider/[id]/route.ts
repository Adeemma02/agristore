import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { authorized } = await requireAdmin();
  if (!authorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const slide = await prisma.heroSlide.findUnique({ where: { id } });

  if (!slide) {
    return NextResponse.json({ error: "Slide not found" }, { status: 404 });
  }

  return NextResponse.json(slide);
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { authorized } = await requireAdmin();
  if (!authorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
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

  try {
    const slide = await prisma.heroSlide.update({
      where: { id },
      data: { imageUrl, title, subtitle, link, order, active },
    });
    return NextResponse.json(slide);
  } catch {
    return NextResponse.json({ error: "Slide not found" }, { status: 404 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { authorized } = await requireAdmin();
  if (!authorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  try {
    await prisma.heroSlide.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Slide not found" }, { status: 404 });
  }
}
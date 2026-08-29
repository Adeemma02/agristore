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
  const product = await prisma.product.findUnique({
    where: { id },
    include: { category: true, images: true, variants: true },
  });

  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }
  return NextResponse.json(product);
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
  const { name, description, categoryId, discountPct, images, variants } = body;

  if (!name?.trim() || !categoryId || !variants?.length) {
    return NextResponse.json(
      { error: "Name, category, and at least one variant are required" },
      { status: 400 }
    );
  }

  const trimmedName = name.trim();

  const existing = await prisma.product.findFirst({
    where: {
      name: { equals: trimmedName, mode: "insensitive" },
      NOT: { id },
    },
  });

  if (existing) {
    return NextResponse.json(
      { error: "Product name already taken" },
      { status: 409 }
    );
  }

  try {
    await prisma.productImage.deleteMany({ where: { productId: id } });
    await prisma.productVariant.deleteMany({ where: { productId: id } });

    const product = await prisma.product.update({
      where: { id },
      data: {
        name: trimmedName,
        description,
        categoryId,
        discountPct: discountPct || null,
        images: {
          create: (images || []).map((url: string) => ({ url })),
        },
        variants: {
          create: variants.map(
            (v: { label: string; price: number; stock: number }) => ({
              label: v.label,
              price: v.price,
              stock: v.stock,
            })
          ),
        },
      },
      include: { images: true, variants: true },
    });

    return NextResponse.json(product);
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code: string }).code === "P2002"
    ) {
      return NextResponse.json(
        { error: "Product name already taken" },
        { status: 409 }
      );
    }
    throw error;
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
  await prisma.product.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
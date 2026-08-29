import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";

export async function GET() {
  const { authorized } = await requireAdmin();
  if (!authorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const products = await prisma.product.findMany({
    include: { category: true, images: true, variants: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(products);
}

export async function POST(req: Request) {
  const { authorized } = await requireAdmin();
  if (!authorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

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
    where: { name: { equals: trimmedName, mode: "insensitive" } },
  });

  if (existing) {
    return NextResponse.json(
      { error: "Product name already taken" },
      { status: 409 }
    );
  }

  try {
    const product = await prisma.product.create({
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

    return NextResponse.json(product, { status: 201 });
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
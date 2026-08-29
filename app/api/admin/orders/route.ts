import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");

  const orders = await prisma.order.findMany({
    where:
      status && status !== "ALL"
        ? { status: status as "PENDING" | "PROCESSING" | "SHIPPED" | "DELIVERED" }
        : undefined,
    include: {
      user: { select: { id: true, name: true, email: true } },
      items: {
        include: {
          productVariant: {
            include: {
              product: { select: { id: true, name: true } },
            },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(orders);
}
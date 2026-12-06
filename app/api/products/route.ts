import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
export const dynamic = "force-dynamic";
export async function GET() {
  const products = await prisma.product.findMany({
    where: { active: true },
    include: { images: { orderBy: { createdAt: "asc" } } },
    orderBy: [{ featured: "desc" }, { newArrival: "desc" }, { createdAt: "desc" }]
  });
  return NextResponse.json(products);
}

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/auth";
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!await isAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const urls = Array.isArray(body.urls) ? body.urls.filter((u: unknown) => typeof u === "string" && u.startsWith("/uploads/")) : [];
  if (!urls.length) return NextResponse.json({ error: "No uploaded images supplied." }, { status: 400 });
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) return NextResponse.json({ error: "Product not found." }, { status: 404 });
  await prisma.productImage.updateMany({ where: { productId: id }, data: { isPrimary: false } });
  await prisma.productImage.createMany({ data: urls.map((url: string, i: number) => ({ productId: id, url, alt: product.name, isPrimary: i === 0 })) });
  await prisma.product.update({ where: { id }, data: { image: urls[0] } });
  return NextResponse.json({ ok: true });
}

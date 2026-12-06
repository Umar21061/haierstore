import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/auth";
import { unlink } from "node:fs/promises";
import path from "node:path";
export const runtime = "nodejs";
export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!await isAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const image = await prisma.productImage.findUnique({ where: { id } });
  if (!image) return NextResponse.json({ error: "Image not found." }, { status: 404 });
  await prisma.productImage.delete({ where: { id } });
  if (image.url.startsWith("/uploads/")) {
    try { await unlink(path.join(process.cwd(), "public", image.url.slice("/uploads/".length))); } catch {}
  }
  const remaining = await prisma.productImage.findFirst({ where: { productId: image.productId }, orderBy: { createdAt: "asc" } });
  if (image.isPrimary && remaining) await prisma.product.update({ where: { id: image.productId }, data: { image: remaining.url } });
  return NextResponse.json({ ok: true });
}

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/auth";
import { readFile } from "node:fs/promises";
import path from "node:path";
export const runtime = "nodejs";
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!await isAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const image = await prisma.productImage.findUnique({ where: { id } });
  if (!image || !image.url.startsWith("/uploads/")) return NextResponse.json({ error: "Image not found." }, { status: 404 });
  try {
    const file = await readFile(path.join(process.cwd(), "public", image.url.slice("/uploads/".length)));
    const ext = path.extname(image.url).toLowerCase();
    const type = ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : "image/jpeg";
    return new NextResponse(file, { headers: { "Content-Type": type, "Content-Disposition": `attachment; filename="product-image${ext}"`, "Cache-Control": "no-store" } });
  } catch { return NextResponse.json({ error: "Image file is missing from server storage." }, { status: 404 }); }
}

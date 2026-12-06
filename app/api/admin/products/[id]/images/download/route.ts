import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/auth";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { makeZip } from "@/lib/zip";
export const runtime = "nodejs";
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!await isAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const product = await prisma.product.findUnique({ where: { id }, include: { images: true } });
  if (!product) return NextResponse.json({ error: "Product not found." }, { status: 404 });
  const files = [];
  for (let i=0;i<product.images.length;i++) {
    const image = product.images[i];
    if (!image.url.startsWith("/uploads/")) continue;
    try { files.push({ name: `${product.model}-${i+1}${path.extname(image.url)}`, data: await readFile(path.join(process.cwd(),"public","uploads",path.basename(image.url))) }); } catch {}
  }
  if (!files.length) return NextResponse.json({ error: "No locally uploaded gallery images to download." }, { status: 404 });
  const zip = makeZip(files);
  return new NextResponse(zip, { headers: { "Content-Type": "application/zip", "Content-Disposition": `attachment; filename="${product.model}-images.zip"`, "Content-Length": String(zip.length), "Cache-Control": "no-store" } });
}

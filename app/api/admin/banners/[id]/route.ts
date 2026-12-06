import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/auth";
import { z } from "zod";
const schema = z.object({
  title: z.string().min(2).max(120), subtitle: z.string().max(300).default(""),
  image: z.string().min(1).refine(v => v.startsWith("/uploads/") || /^https?:\/\//.test(v), "Upload a banner image."),
  ctaLabel: z.string().max(40).default("Explore offers"), ctaUrl: z.string().max(500).default("#shop"),
  sortOrder: z.coerce.number().int().default(0), active: z.coerce.boolean().default(true),
});
export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!await isAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params; const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Check the banner fields." }, { status: 400 });
  try { return NextResponse.json(await prisma.siteBanner.update({ where: { id }, data: parsed.data })); }
  catch { return NextResponse.json({ error: "Banner not found." }, { status: 404 }); }
}
export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!await isAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params; try { await prisma.siteBanner.delete({ where: { id } }); return NextResponse.json({ ok: true }); }
  catch { return NextResponse.json({ error: "Banner not found." }, { status: 404 }); }
}

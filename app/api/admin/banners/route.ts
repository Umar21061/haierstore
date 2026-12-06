import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/auth";
import { z } from "zod";
const schema = z.object({
  title: z.string().min(2).max(120),
  subtitle: z.string().max(300).default(""),
  image: z.string().min(1).refine(v => v.startsWith("/uploads/") || /^https?:\/\//.test(v), "Upload a banner image."),
  ctaLabel: z.string().max(40).default("Explore offers"),
  ctaUrl: z.string().max(500).default("#shop"),
  sortOrder: z.coerce.number().int().default(0),
  active: z.coerce.boolean().default(true),
});
export async function GET() {
  if (!await isAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json(await prisma.siteBanner.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] }));
}
export async function POST(req: NextRequest) {
  if (!await isAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Check the banner fields.", details: parsed.error.flatten() }, { status: 400 });
  return NextResponse.json(await prisma.siteBanner.create({ data: parsed.data }), { status: 201 });
}

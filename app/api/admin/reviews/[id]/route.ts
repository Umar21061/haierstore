import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/auth";
import { z } from "zod";
const schema = z.object({ reviewer: z.string().trim().min(2).max(60), rating: z.coerce.number().int().min(1).max(5), title: z.string().max(100).default(""), body: z.string().trim().min(10).max(1200), status: z.enum(["PENDING", "APPROVED", "REJECTED"]) });
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!await isAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params; const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Check the review fields." }, { status: 400 });
  try { return NextResponse.json(await prisma.productReview.update({ where: { id }, data: parsed.data })); }
  catch { return NextResponse.json({ error: "Review not found." }, { status: 404 }); }
}
export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!await isAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params; try { await prisma.productReview.delete({ where: { id } }); return NextResponse.json({ ok: true }); }
  catch { return NextResponse.json({ error: "Review not found." }, { status: 404 }); }
}

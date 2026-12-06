import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
export const dynamic = "force-dynamic";
const schema = z.object({
  reviewer: z.string().trim().min(2).max(60),
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().trim().max(100).default(""),
  body: z.string().trim().min(10).max(1200),
});
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const reviews = await prisma.productReview.findMany({ where: { productId: id, status: "APPROVED" }, orderBy: { createdAt: "desc" } });
  return NextResponse.json(reviews);
}
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await prisma.product.findFirst({ where: { id, active: true }, select: { id: true } });
  if (!product) return NextResponse.json({ error: "Product not found." }, { status: 404 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Please enter your name, a rating and a review of at least 10 characters." }, { status: 400 });
  const review = await prisma.productReview.create({ data: { ...parsed.data, productId: id } });
  return NextResponse.json({ ok: true, message: "Thank you. Your review will appear after approval." }, { status: 201 });
}

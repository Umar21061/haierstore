import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
const schema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(7).max(30),
  email: z.string().email().optional().or(z.literal("")),
  message: z.string().trim().min(5).max(2000),
  productId: z.string().optional()
});
export async function POST(req: NextRequest) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Please check your contact details and message." }, { status: 400 });
  const d = parsed.data;
  const enquiry = await prisma.enquiry.create({ data: { name: d.name, phone: d.phone, email: d.email || null, message: d.message, productId: d.productId || null } });
  return NextResponse.json({ ok: true, id: enquiry.id }, { status: 201 });
}

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/auth";
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!await isAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const status = ["NEW", "CONTACTED", "RESOLVED"].includes(body.status) ? body.status : undefined;
  const notes = typeof body.notes === "string" ? body.notes.slice(0, 2000) : undefined;
  if (!status && notes === undefined) return NextResponse.json({ error: "No valid updates supplied." }, { status: 400 });
  return NextResponse.json(await prisma.enquiry.update({ where: { id }, data: { ...(status ? { status } : {}), ...(notes !== undefined ? { notes } : {}) } }));
}

import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";

export const runtime = "nodejs";
const allowed = new Map([["image/jpeg", ".jpg"], ["image/png", ".png"], ["image/webp", ".webp"]]);
export async function POST(req: NextRequest) {
  if (!await isAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const form = await req.formData();
  const files = form.getAll("files").filter((v): v is File => v instanceof File);
  if (!files.length) return NextResponse.json({ error: "Choose at least one image." }, { status: 400 });
  if (files.length > 10) return NextResponse.json({ error: "Upload up to 10 images at a time." }, { status: 400 });
  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  const saved: string[] = [];
  for (const file of files) {
    const ext = allowed.get(file.type);
    if (!ext) return NextResponse.json({ error: "Only JPG, PNG and WebP images are supported." }, { status: 400 });
    if (file.size > 5 * 1024 * 1024) return NextResponse.json({ error: "Each image must be 5 MB or smaller." }, { status: 400 });
    const name = `${randomUUID()}${ext}`;
    await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
    saved.push(`/uploads/${name}`);
  }
  return NextResponse.json({ urls: saved }, { status: 201 });
}

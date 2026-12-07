
import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { put } from "@vercel/blob";
import { randomUUID } from "node:crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const allowed = new Map([
  ["image/jpeg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"],
]);

const MAX_TOTAL_SIZE = 4 * 1024 * 1024;

export async function POST(req: NextRequest) {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const form = await req.formData();

    const files = form
      .getAll("files")
      .filter((value): value is File => value instanceof File);

    if (!files.length) {
      return NextResponse.json(
        { error: "Choose at least one image." },
        { status: 400 }
      );
    }

    if (files.length > 10) {
      return NextResponse.json(
        { error: "Upload up to 10 images at a time." },
        { status: 400 }
      );
    }

    let totalSize = 0;

    for (const file of files) {
      if (!allowed.has(file.type)) {
        return NextResponse.json(
          { error: "Only JPG, PNG and WebP images are supported." },
          { status: 400 }
        );
      }

      if (file.size === 0) {
        return NextResponse.json(
          { error: "One of the selected images is empty." },
          { status: 400 }
        );
      }

      totalSize += file.size;
    }

    if (totalSize > MAX_TOTAL_SIZE) {
      return NextResponse.json(
        {
          error:
            "The combined image size must be 4 MB or less. Please upload fewer or smaller images at a time.",
        },
        { status: 400 }
      );
    }

    const saved: string[] = [];

    for (const file of files) {
      const ext = allowed.get(file.type)!;
      const filename = `store-images/${randomUUID()}${ext}`;

      const blob = await put(filename, file, {
        access: "public",
        contentType: file.type,
      });

      saved.push(blob.url);
    }

    return NextResponse.json(
      { urls: saved },
      { status: 201 }
    );
  } catch (error) {
    console.error("Image upload error:", error);

    return NextResponse.json(
      { error: "Image upload failed. Please try again." },
      { status: 500 }
    );
  }
}

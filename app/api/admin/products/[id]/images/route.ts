
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isAllowedImageUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;

  // Support existing local image paths.
  if (value.startsWith("/uploads/")) return true;

  // Support public Vercel Blob image URLs.
  try {
    const url = new URL(value);

    return (
      url.protocol === "https:" &&
      url.hostname.endsWith(".public.blob.vercel-storage.com")
    );
  } catch {
    return false;
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await params;
    const body = await req.json().catch(() => ({}));

    // Validate URLs and explicitly keep the result typed as string[].
    const urls: string[] = Array.isArray(body.urls)
      ? Array.from(
          new Set(
            body.urls.filter(
              (url: unknown): url is string => isAllowedImageUrl(url)
            )
          )
        )
      : [];

    if (urls.length === 0) {
      return NextResponse.json(
        { error: "No valid uploaded images supplied." },
        { status: 400 }
      );
    }

    if (urls.length > 10) {
      return NextResponse.json(
        { error: "You can add up to 10 images at a time." },
        { status: 400 }
      );
    }

    const product = await prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      return NextResponse.json(
        { error: "Product not found." },
        { status: 404 }
      );
    }

    await prisma.$transaction([
      prisma.productImage.updateMany({
        where: { productId: id },
        data: { isPrimary: false },
      }),

      prisma.productImage.createMany({
        data: urls.map((url: string, index: number) => ({
          productId: id,
          url,
          alt: product.name,
          isPrimary: index === 0,
        })),
      }),

      prisma.product.update({
        where: { id },
        data: { image: urls[0] },
      }),
    ]);

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Product image gallery error:", error);

    return NextResponse.json(
      { error: "Could not save product images." },
      { status: 500 }
    );
  }
}

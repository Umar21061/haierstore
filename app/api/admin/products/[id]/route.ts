
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/auth";

type Context = {
  params: Promise<{ id: string }>;
};

export async function PUT(req: NextRequest, { params }: Context) {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await params;
    const body = await req.json();

    const existing = await prisma.product.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Product not found." },
        { status: 404 }
      );
    }

    const name = String(body.name ?? existing.name).trim();
    const model = String(body.model ?? existing.model).trim();
    const category = String(body.category ?? existing.category).trim();
    const image = String(body.image ?? existing.image).trim();
    const price = Number(body.price ?? existing.price);
    const stock = Number(body.stock ?? existing.stock);

    if (!name || !model || !category || !image) {
      return NextResponse.json(
        { error: "Name, model, category and image are required." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(price) || price < 0) {
      return NextResponse.json(
        { error: "Enter a valid product price." },
        { status: 400 }
      );
    }

    if (!Number.isInteger(stock) || stock < 0) {
      return NextResponse.json(
        { error: "Enter a valid stock quantity." },
        { status: 400 }
      );
    }

    const specifications =
      body.specifications === undefined
        ? existing.specifications
        : typeof body.specifications === "string"
          ? body.specifications
          : JSON.stringify(body.specifications || {});

    try {
      JSON.parse(specifications);
    } catch {
      return NextResponse.json(
        { error: "Specifications must contain valid JSON." },
        { status: 400 }
      );
    }

    const compareAt =
      body.compareAt === undefined
        ? existing.compareAt
        : body.compareAt === null || body.compareAt === ""
          ? null
          : Number(body.compareAt);

    if (
      compareAt !== null &&
      (!Number.isFinite(compareAt) || compareAt < 0)
    ) {
      return NextResponse.json(
        { error: "Enter a valid compare-at price." },
        { status: 400 }
      );
    }

    const product = await prisma.product.update({
      where: { id },
      data: {
        name,
        model,
        category,
        description: String(
          body.description ?? existing.description
        ),
        price: Math.round(price),
        compareAt:
          compareAt === null ? null : Math.round(compareAt),
        image,
        stock,
        featured: body.featured ?? existing.featured,
        active: body.active ?? existing.active,
        bestSeller: body.bestSeller ?? existing.bestSeller,
        newArrival: body.newArrival ?? existing.newArrival,
        warranty:
          body.warranty === undefined
            ? existing.warranty
            : body.warranty
              ? String(body.warranty)
              : null,
        specifications,
      },
      include: { images: true },
    });

    return NextResponse.json(product);
  } catch (error: any) {
    console.error("Admin product PUT error:", error);

    if (error?.code === "P2002") {
      return NextResponse.json(
        { error: "This model number already exists." },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: "Could not update product." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: Context
) {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await params;

    const product = await prisma.product.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!product) {
      return NextResponse.json(
        { error: "Product not found." },
        { status: 404 }
      );
    }

    await prisma.product.delete({
      where: { id },
    });

    return NextResponse.json({
      ok: true,
      message: "Product permanently deleted.",
    });
  } catch (error) {
    console.error("Admin product DELETE error:", error);

    return NextResponse.json(
      { error: "Could not permanently delete product." },
      { status: 500 }
    );
  }
}

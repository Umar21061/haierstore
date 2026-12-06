
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const products = await prisma.product.findMany({
      include: {
        images: {
          orderBy: { createdAt: "asc" },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(products);
  } catch (error) {
    console.error("Admin products GET error:", error);
    return NextResponse.json(
      { error: "Could not load products." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();

    const name = String(body.name || "").trim();
    const model = String(body.model || "").trim();
    const category = String(body.category || "").trim();
    const description = String(body.description || "");
    const image = String(body.image || "").trim();

    const price = Number(body.price);
    const stock = Number(body.stock);

    if (!name || !model || !category || !image) {
      return NextResponse.json(
        { error: "Name, model, category and product image are required." },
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
      typeof body.specifications === "string"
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

    const product = await prisma.product.create({
      data: {
        name,
        model,
        category,
        description,
        price: Math.round(price),
        compareAt:
          body.compareAt === null ||
          body.compareAt === "" ||
          body.compareAt === undefined
            ? null
            : Math.round(Number(body.compareAt)),
        image,
        stock,
        featured: Boolean(body.featured),
        active: body.active !== false,
        bestSeller: Boolean(body.bestSeller),
        newArrival: Boolean(body.newArrival),
        warranty: body.warranty ? String(body.warranty) : null,
        specifications,
      },
    });

    return NextResponse.json(product, { status: 201 });
  } catch (error: any) {
    console.error("Admin product POST error:", error);

    if (error?.code === "P2002") {
      return NextResponse.json(
        { error: "This model number already exists. Please use a different model number." },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: "Could not create product. Please check the entered details." },
      { status: 500 }
    );
  }
}

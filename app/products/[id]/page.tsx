
import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { money } from "@/lib/money";
import ProductReviews from "@/components/product-reviews";

export const dynamic = "force-dynamic";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const product = await prisma.product.findFirst({
    where: { id, active: true },
    include: {
      images: {
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (!product) notFound();

  const rawSpecs = product.specifications || "";
  let specRows: { key: string; value: string }[] = [];

  try {
    const parsed = JSON.parse(rawSpecs);

    if (
      parsed &&
      typeof parsed === "object" &&
      !Array.isArray(parsed)
    ) {
      specRows = Object.entries(parsed).map(([key, value]) => ({
        key,
        value: String(value ?? ""),
      }));
    } else {
      specRows = rawSpecs
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line, index) => {
          const separator = line.indexOf(":");

          return separator >= 0
            ? {
                key: line.slice(0, separator).trim(),
                value: line.slice(separator + 1).trim(),
              }
            : {
                key: `Specification ${index + 1}`,
                value: line,
              };
        });
    }
  } catch {
    specRows = rawSpecs
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line, index) => {
        const separator = line.indexOf(":");

        return separator >= 0
          ? {
              key: line.slice(0, separator).trim(),
              value: line.slice(separator + 1).trim(),
            }
          : {
              key: `Specification ${index + 1}`,
              value: line,
            };
      });
  }

  const whatsapp =
    process.env.NEXT_PUBLIC_STORE_WHATSAPP || "923114648875";

  const site =
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://www.thedigitalhub.com.pk";

  const message = encodeURIComponent(
    `Assalam-o-Alaikum, please share details for ${product.name} (${product.model}). Product: ${site}/products/${product.id}`
  );

  return (
    <main className="product-detail-page">
      <header className="detail-top">
        <Link href="/">
          THE DIGITAL HUB <span>HAIER STORE</span>
        </Link>
        <Link href="/">← Back to store</Link>
      </header>

      <div className="detail-layout">
        <div className="detail-gallery">
          <img
            className="detail-main-image"
            src={product.image}
            alt={product.name}
          />

          <div className="detail-thumbs">
            {product.images.map((img) => (
              <img
                key={img.id}
                src={img.url}
                alt={img.alt || product.name}
              />
            ))}
          </div>
        </div>

        <section className="detail-copy">
          <div className="eyebrow">
            {product.category} · HAIER
          </div>

          <h1>{product.name}</h1>

          <p className="detail-model">
            Model: {product.model}
          </p>

          <div className="detail-price">
            {product.price > 0
              ? money(product.price)
              : "Contact for Price"}

            {product.compareAt &&
              product.compareAt > product.price && (
                <del>{money(product.compareAt)}</del>
              )}
          </div>

          <p>{product.description}</p>

          <p
            className={
              product.stock > 0
                ? "availability available"
                : "availability"
            }
          >
            {product.stock > 0
              ? "Available to enquire"
              : "Check availability with our team"}
          </p>

          {product.warranty && (
            <p>
              <b>Warranty:</b> {product.warranty}
            </p>
          )}

          <a
            className="primary-button"
            href={`https://wa.me/${whatsapp}?text=${message}`}
            target="_blank"
            rel="noreferrer"
          >
            Enquire on WhatsApp →
          </a>

          <p className="detail-note">
            Please confirm current price, stock, delivery and warranty
            before placing an order.
          </p>

          {specRows.length > 0 && (
            <div className="spec-panel">
              <h2>Specifications</h2>

              {specRows.map((item, index) => (
                <div key={`${item.key}-${index}`}>
                  <span>{item.key}</span>
                  <b>{item.value}</b>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <div className="detail-review-wrap">
        <ProductReviews productId={product.id} />
      </div>

      <footer className="detail-footer">
        © {new Date().getFullYear()} The Digital Hub. All Rights Reserved.
      </footer>
    </main>
  );
}

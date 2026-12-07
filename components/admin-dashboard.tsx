
"use client";

import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Plus,
  LogOut,
  Pencil,
  Trash2,
  X,
  Save,
  ExternalLink,
  MessageSquare,
  ImagePlus,
  Images,
  Star,
} from "lucide-react";
import {
  AdminBannerManager,
  AdminReviewManager,
} from "@/components/admin-content-managers";
import { money } from "@/lib/money";

type Product = {
  id: string;
  name: string;
  model: string;
  category: string;
  description: string;
  price: number;
  compareAt: number | null;
  image: string;
  stock: number;
  featured: boolean;
  active: boolean;
  bestSeller?: boolean;
  newArrival?: boolean;
  warranty?: string | null;
  images?: { id: string; url: string }[];
};

type Order = {
  id: string;
  orderNumber: string;
  customer: string;
  phone: string;
  city: string;
  total: number;
  status: string;
  payment: string;
  createdAt: string;
  items: { name: string; quantity: number }[];
};

const blank = {
  name: "",
  model: "",
  category: "Air Conditioners",
  description: "",
  price: "",
  compareAt: null as number | null,
  image: "",
  stock: 1,
  featured: false,
  active: true,
  bestSeller: false,
  newArrival: false,
  warranty: "",
 specifications: "",
  uploadedUrls: [] as string[],
};

export default function AdminDashboard() {
  const [tab, setTab] = useState("overview");
  const [showNew, setShowNew] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [enquiries, setEnquiries] = useState<any[]>([]);
  const [edit, setEdit] = useState<Product | null>(null);
  const [form, setForm] = useState<any>(blank);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    try {
      const [p, o, e] = await Promise.all([
        fetch("/api/admin/products"),
        fetch("/api/admin/orders"),
        fetch("/api/admin/enquiries"),
      ]);

      if (p.status === 401) {
        location.href = "/admin";
        return;
      }

      if (!p.ok || !o.ok) {
        throw new Error("Could not load dashboard data.");
      }

      setProducts(await p.json());
      setOrders(await o.json());
      setEnquiries(e.ok ? await e.json() : []);
    } catch (error) {
      console.error("Admin dashboard loading error:", error);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function startEdit(p?: Product) {
    setEdit(p || null);
    setShowNew(!p);
    setForm(p ? { ...p, uploadedUrls: [] } : { ...blank });
    setError("");
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");

    const payload = { ...form };
    delete payload.uploadedUrls;

    try {
      const r = await fetch(
        edit ? `/api/admin/products/${edit.id}` : "/api/admin/products",
        {
          method: edit ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const d = await r.json().catch(() => ({}));

      if (!r.ok) {
        setSaving(false);
        setError(d.error || "Save failed");
        return;
      }

      if (form.uploadedUrls?.length) {
        const ir = await fetch(`/api/admin/products/${d.id}/images`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ urls: form.uploadedUrls }),
        });

        if (!ir.ok) {
          setSaving(false);
          setError("Product saved, but image gallery could not be linked.");
          return;
        }
      }

      setSaving(false);
      setEdit(null);
      setShowNew(false);
      await load();
    } catch {
      setSaving(false);
      setError("Network error. Could not save product.");
    }
  }

  async function deleteProduct(id: string) {
    const confirmed = confirm(
      "PERMANENTLY DELETE this product?\n\n" +
        "This action cannot be undone.\n\n" +
        "Existing order history will be preserved."
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`/api/admin/products/${id}`, {
        method: "DELETE",
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        alert(result.error || "Could not delete product.");
        return;
      }

      alert("Product permanently deleted.");
      await load();
    } catch (error) {
      console.error("Product deletion error:", error);
      alert("Network error. Could not delete product.");
    }
  }

  async function status(id: string, status: string) {
    await fetch(`/api/admin/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    load();
  }

  async function logout() {
    await fetch("/api/admin/login", { method: "DELETE" });
    location.href = "/admin";
  }

  const revenue = orders
    .filter((o) => o.status !== "CANCELLED")
    .reduce((s, o) => s + o.total, 0);

  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <div className="side-label">WORKSPACE</div>

        {[
          { id: "overview", label: "Overview", icon: LayoutDashboard },
          { id: "products", label: "Products", icon: Package },
          { id: "orders", label: "Orders", icon: ShoppingCart },
          { id: "enquiries", label: "Enquiries", icon: MessageSquare },
          { id: "banners", label: "Banners", icon: Images },
          { id: "reviews", label: "Reviews", icon: Star },
        ].map((x) => (
          <button
            key={x.id}
            className={tab === x.id ? "side-link selected" : "side-link"}
            onClick={() => setTab(x.id)}
          >
            <x.icon size={18} />
            {x.label}
          </button>
        ))}

        <div className="sidebar-bottom">
          <a href="/" target="_blank">
            <ExternalLink size={16} /> View storefront
          </a>
          <button onClick={logout}>
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </aside>

      <section className="admin-main">
        <header className="admin-top">
          <div>
            <small>HAIER STORE MANAGEMENT</small>
            <h1>
              {tab === "overview"
                ? "Overview"
                : tab === "products"
                  ? "Products"
                  : tab === "orders"
                    ? "Orders"
                    : tab === "enquiries"
                      ? "Enquiries"
                      : tab === "banners"
                        ? "Homepage banners"
                        : "Product reviews"}
            </h1>
          </div>

          <div className="admin-top-right">
            <a
              className="admin-brand-right"
              href="/"
              aria-label="The Digital Hub storefront"
            >
              <span className="brand-mark">D</span>
              <span>
                <b>THE DIGITAL HUB</b>
                <small>HAIER STORE · ADMIN</small>
              </span>
            </a>
            <span className="admin-live">● Admin session active</span>
          </div>
        </header>

        {tab === "overview" && (
          <>
            <div className="stats-grid">
              <div className="stat-card">
                <span>Active products</span>
                <b>{products.filter((p) => p.active).length}</b>
                <small>In your catalogue</small>
              </div>

              <div className="stat-card">
                <span>Categories</span>
                <b>{new Set(products.map((p) => p.category)).size}</b>
                <small>Categories in use</small>
              </div>

              <div className="stat-card">
                <span>Out of stock</span>
                <b>{products.filter((p) => p.stock <= 0).length}</b>
                <small>Need stock updates</small>
              </div>

              <div className="stat-card">
                <span>Featured products</span>
                <b>{products.filter((p) => p.featured).length}</b>
                <small>Homepage selection</small>
              </div>

              <div className="stat-card">
                <span>Customer enquiries</span>
                <b>{enquiries.filter((q) => q.status === "NEW").length}</b>
                <small>Awaiting response</small>
              </div>

              <div className="stat-card">
                <span>Total orders</span>
                <b>{orders.length}</b>
                <small>Order records</small>
              </div>

              <div className="stat-card">
                <span>Order value</span>
                <b>{money(revenue)}</b>
                <small>Excluding cancelled orders</small>
              </div>

              <div className="stat-card">
                <span>New orders</span>
                <b>{orders.filter((o) => o.status === "NEW").length}</b>
                <small>Need attention</small>
              </div>
            </div>

            <div className="admin-panel">
              <div className="panel-head">
                <div>
                  <h2>Recent orders</h2>
                  <p>Latest customer checkouts</p>
                </div>
                <button
                  className="outline-button"
                  onClick={() => setTab("orders")}
                >
                  View all
                </button>
              </div>
              <OrderTable orders={orders.slice(0, 5)} onStatus={status} />
            </div>

            <div className="admin-panel">
              <div className="panel-head">
                <div>
                  <h2>Product catalogue</h2>
                  <p>Recently added products</p>
                </div>
                <button
                  className="outline-button"
                  onClick={() => setTab("products")}
                >
                  Manage products
                </button>
              </div>

              <div className="mini-products">
                {products.slice(0, 4).map((p) => (
                  <div key={p.id}>
                    <img src={p.image} alt="" />
                    <span>
                      <b>{p.name}</b>
                      <small>{p.model}</small>
                    </span>
                    <strong>{money(p.price)}</strong>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {tab === "products" && (
          <div className="admin-panel">
            <div className="panel-head">
              <div>
                <h2>Manage products</h2>
                <p>
                  Add and update your Haier catalogue. Changes appear on the
                  storefront.
                </p>
              </div>
              <button
                className="primary-button"
                onClick={() => startEdit()}
              >
                <Plus size={16} /> Add product
              </button>
            </div>

            <div className="product-table">
              {products.length === 0 && (
                <p className="empty-admin">No products found.</p>
              )}

              {products.map((p) => (
                <div className="product-row" key={p.id}>
                  <img src={p.image} alt="" />

                  <div className="product-row-name">
                    <b>{p.name}</b>
                    <small>{p.model} · {p.category}</small>
                  </div>

                  <strong>{money(p.price)}</strong>

                  <span className={p.stock > 0 ? "stock-ok" : "stock-low"}>
                    {p.stock} in stock
                  </span>

                  <span>{p.active ? "Active" : "Archived"}</span>

                  <div className="row-actions">
                    <button
                      type="button"
                      onClick={() => startEdit(p)}
                      aria-label="Edit product"
                      title="Edit product"
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteProduct(p.id)}
                      aria-label="Delete product"
                      title="Permanently delete product"
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "6px",
                        padding: "8px 12px",
                        background: "#dc2626",
                        color: "#ffffff",
                        border: "none",
                        borderRadius: "6px",
                        cursor: "pointer",
                        fontWeight: 600,
                        whiteSpace: "nowrap",
                      }}
                    >
                      <Trash2 size={16} />
                      Delete
                    </button>

                    {p.images?.length ? (
                      <>
                        <a
                          href={`/api/admin/products/${p.id}/images/download`}
                          title="Download all product images as ZIP"
                        >
                          ZIP
                        </a>

                        {p.images.map((im) => (
                          <span
                            className="admin-image-actions"
                            key={im.id}
                          >
                            <a
                              href={`/api/admin/images/${im.id}/download`}
                              title="Download image"
                            >
                              ↓
                            </a>

                            <button
                              type="button"
                              title="Remove image"
                              onClick={async () => {
                                if (!confirm("Remove this product image?")) {
                                  return;
                                }

                                await fetch(`/api/admin/images/${im.id}`, {
                                  method: "DELETE",
                                });

                                load();
                              }}
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "orders" && (
          <div className="admin-panel">
            <div className="panel-head">
              <div>
                <h2>Customer orders</h2>
                <p>Update each order as it moves through fulfilment.</p>
              </div>
            </div>
            <OrderTable orders={orders} onStatus={status} />
          </div>
        )}

        {tab === "enquiries" && (
          <div className="admin-panel">
            <div className="panel-head">
              <div>
                <h2>Customer enquiries</h2>
                <p>Product questions submitted from the storefront.</p>
              </div>
            </div>

            {enquiries.length === 0 ? (
              <p className="empty-admin">No enquiries yet.</p>
            ) : (
              enquiries.map((q) => (
                <div className="enquiry-row" key={q.id}>
                  <div>
                    <b>{q.name}</b>
                    <small>
                      {q.phone} · {q.email || "No email"} ·{" "}
                      {new Date(q.createdAt).toLocaleString()}
                    </small>
                    <p>{q.message}</p>

                    {q.product && (
                      <small>
                        Product: {q.product.name} ({q.product.model})
                      </small>
                    )}
                  </div>

                  <select
                    value={q.status}
                    onChange={async (e) => {
                      await fetch(`/api/admin/enquiries/${q.id}`, {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ status: e.target.value }),
                      });
                      load();
                    }}
                  >
                    <option>NEW</option>
                    <option>CONTACTED</option>
                    <option>RESOLVED</option>
                  </select>
                </div>
              ))
            )}
          </div>
        )}

        {tab === "banners" && <AdminBannerManager />}
        {tab === "reviews" && <AdminReviewManager />}
      </section>

      {form && (
        <>
          {/* Modal is mounted only while editing */}
          {(edit || tab === "products") && false && null}
        </>
      )}

      {(edit !== null || showNew) && (
        <ProductModal
          form={form}
          setForm={setForm}
          onClose={() => {
            setEdit(null);
            setShowNew(false);
          }}
          onSave={save}
          error={error}
          saving={saving}
          setError={setError}
        />
      )}
    </main>
  );
}

function OrderTable({
  orders,
  onStatus,
}: {
  orders: Order[];
  onStatus: (id: string, status: string) => void;
}) {
  return (
    <div className="order-table">
      {orders.length === 0 && (
        <p className="empty-admin">No orders yet.</p>
      )}

      {orders.map((o) => (
        <div className="order-row" key={o.id}>
          <div>
            <b>{o.orderNumber}</b>
            <small>{o.customer} · {o.phone}</small>
          </div>

          <span>{o.city}</span>
          <strong>{money(o.total)}</strong>
          <span className="status-pill">{o.status}</span>

          <select
            value={o.status}
            onChange={(e) => onStatus(o.id, e.target.value)}
          >
            <option>NEW</option>
            <option>CONFIRMED</option>
            <option>PROCESSING</option>
            <option>SHIPPED</option>
            <option>DELIVERED</option>
            <option>CANCELLED</option>
          </select>
        </div>
      ))}
    </div>
  );
}

function ProductModal({
  form,
  setForm,
  onClose,
  onSave,
  error,
  saving,
  setError,
}: {
  form: any;
  setForm: (v: any) => void;
  onClose: () => void;
  onSave: (e: React.FormEvent) => void;
  error: string;
  saving: boolean;
  setError: (v: string) => void;
}) {
  return (
    <div className="modal-backdrop">
      <form className="product-modal" onSubmit={onSave}>
        <div className="modal-head">
          <div>
            <small>CATALOGUE</small>
            <h2>{form.id ? "Edit product" : "Add product"}</h2>
          </div>

          <button
            type="button"
            className="icon-button"
            onClick={onClose}
          >
            <X />
          </button>
        </div>

        <div className="modal-grid">
          <label>
            Product name
            <input
              required
              value={form.name}
              onChange={(e) =>
                setForm({ ...form, name: e.target.value })
              }
            />
          </label>

          <label>
            Model number
            <input
              required
              value={form.model}
              onChange={(e) =>
                setForm({ ...form, model: e.target.value })
              }
            />
          </label>

          <label>
            Category
            <select
              value={form.category}
              onChange={(e) =>
                setForm({ ...form, category: e.target.value })
              }
            >
              {[
                "Air Conditioners",
                "Refrigerators",
                "Washing Machines",
                "LED TVs",
                "Deep Freezers",
                "Microwave Ovens",
                "Kitchen Appliances",
                "Water Dispensers",
              ].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>

          <label>
            Price (PKR)
            <input
              type="number"
              min="0"
              required
              value={form.price}
              onChange={(e) =>
                setForm({ ...form, price: Number(e.target.value) })
              }
            />
          </label>

          <label>
            Compare-at price
            <input
              type="number"
              min="0"
              value={form.compareAt ?? ""}
              onChange={(e) =>
                setForm({
                  ...form,
                  compareAt: e.target.value
                    ? Number(e.target.value)
                    : null,
                })
              }
            />
          </label>

          <label>
            Stock quantity
            <input
              type="number"
              min="0"
              required
              value={form.stock}
              onChange={(e) =>
                setForm({ ...form, stock: Number(e.target.value) })
              }
            />
          </label>

          <label
            className="span-two upload-field"
            onDragOver={(e) => e.preventDefault()}
            onDrop={async (e) => {
              e.preventDefault();

              const files = Array.from(e.dataTransfer.files) as File[];
              if (!files.length) return;

              const fd = new FormData();
              files.forEach((f) => fd.append("files", f));

              setError("Uploading images...");

              try {
                const r = await fetch("/api/admin/uploads", {
                  method: "POST",
                  body: fd,
                });

                const d = await r.json();

                if (!r.ok) {
                  setError(d.error || "Image upload failed");
                  return;
                }

                setForm((v: any) => ({
                  ...v,
                  image: v.image || d.urls[0],
                  uploadedUrls: [...(v.uploadedUrls || []), ...d.urls],
                }));

                setError("");
              } catch {
                setError("Image upload failed. Please try again.");
              }
            }}
          >
            <span>
              <ImagePlus size={17} /> Upload product images — browse or drag
              and drop (JPG, PNG, WebP · max 5 MB each)
            </span>

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={async (e) => {
                const files = Array.from(e.target.files || []) as File[];
                if (!files.length) return;

                const fd = new FormData();
                files.forEach((f) => fd.append("files", f));

                setError("Uploading images...");

                try {
                  const r = await fetch("/api/admin/uploads", {
                    method: "POST",
                    body: fd,
                  });

                  const d = await r.json();

                  if (!r.ok) {
                    setError(d.error || "Image upload failed");
                    return;
                  }

                  setForm((v: any) => ({
                    ...v,
                    image: v.image || d.urls[0],
                    uploadedUrls: [...(v.uploadedUrls || []), ...d.urls],
                  }));

                  setError("");
                  e.target.value = "";
                } catch {
                  setError("Image upload failed. Please try again.");
                }
              }}
            />

            {(form.uploadedUrls || []).length > 0 && (
              <>
                <small>
                  {form.uploadedUrls.length} image(s) uploaded — preview
                  before saving
                </small>

                <div className="upload-previews">
                  {form.uploadedUrls.map((url: string, i: number) => (
                    <img
                      key={`${url}-${i}`}
                      src={url}
                      alt={`Product preview ${i + 1}`}
                    />
                  ))}
                </div>
              </>
            )}
          </label>

          <label className="span-two">
            Description
            <textarea
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />
          </label>

          <label>
            Warranty details
            <input
              value={form.warranty || ""}
              onChange={(e) =>
                setForm({ ...form, warranty: e.target.value })
              }
              placeholder="Only enter verified warranty"
            />
          </label>

          <label className="span-two">
  Product Specifications
  <textarea
    rows={7}
    value={form.specifications || ""}
    onChange={(e) =>
      setForm({
        ...form,
        specifications: e.target.value,
      })
    }
    placeholder={"Capacity: 1.5 Ton\nCooling Type: Inverter\nEnergy Rating: 5 Star\nColour: White\nWarranty: 10 Years"}
  />
  <small>
    Enter each specification on a separate line.
  </small>
</label>

          <label className="check-label">
            <input
              type="checkbox"
              checked={!!form.featured}
              onChange={(e) =>
                setForm({ ...form, featured: e.target.checked })
              }
            />
            Featured product
          </label>

          <label className="check-label">
            <input
              type="checkbox"
              checked={!!form.bestSeller}
              onChange={(e) =>
                setForm({ ...form, bestSeller: e.target.checked })
              }
            />
            Best seller
          </label>

          <label className="check-label">
            <input
              type="checkbox"
              checked={!!form.newArrival}
              onChange={(e) =>
                setForm({ ...form, newArrival: e.target.checked })
              }
            />
            New arrival
          </label>

          <label className="check-label">
            <input
              type="checkbox"
              checked={form.active !== false}
              onChange={(e) =>
                setForm({ ...form, active: e.target.checked })
              }
            />
            Active on storefront
          </label>
        </div>

        {error && <div className="form-error">{error}</div>}

        <div className="modal-actions">
          <button
            type="button"
            className="outline-button"
            onClick={onClose}
          >
            Cancel
          </button>

          <button className="primary-button" disabled={saving}>
            <Save size={16} />
            {saving ? "Saving..." : "Save product"}
          </button>
        </div>
      </form>
    </div>
  );
}

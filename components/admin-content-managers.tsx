
"use client";

import { useEffect, useState } from "react";
import { ImagePlus, Save, Trash2, Star } from "lucide-react";

type Banner = {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  ctaLabel: string;
  ctaUrl: string;
  sortOrder: number;
  active: boolean;
};

const emptyBanner = {
  title: "",
  subtitle: "",
  image: "",
  ctaLabel: "Explore offers",
  ctaUrl: "#shop",
  sortOrder: 0,
  active: true,
};

export function AdminBannerManager() {
  const [items, setItems] = useState<Banner[]>([]);
  const [form, setForm] = useState<any>(emptyBanner);
  const [editing, setEditing] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    const r = await fetch("/api/admin/banners");

    if (r.status === 401) {
      location.href = "/admin";
      return;
    }

    if (r.ok) {
      setItems(await r.json());
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function upload(file?: File) {
    if (!file || busy) return;

    setBusy(true);
    setMessage("Uploading banner image...");

    try {
      const fd = new FormData();
      fd.append("files", file);

      const r = await fetch("/api/admin/uploads", {
        method: "POST",
        body: fd,
      });

      const d = await r.json();

      if (!r.ok) {
        setMessage(d.error || "Image upload failed.");
        return;
      }

      const newImage = d.urls?.[0];

      if (!newImage) {
        setMessage("No image URL was returned.");
        return;
      }

      // Existing banner: update ONLY the image.
      if (editing) {
        const existing = items.find(
          (item) => item.id === editing
        );

        if (!existing) {
          setMessage("Banner not found. Please refresh and try again.");
          return;
        }

        const updated = {
          title: existing.title,
          subtitle: existing.subtitle,
          image: newImage,
          ctaLabel: existing.ctaLabel,
          ctaUrl: existing.ctaUrl,
          sortOrder: existing.sortOrder,
          active: existing.active,
        };

        const response = await fetch(
          `/api/admin/banners/${editing}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(updated),
          }
        );

        const result = await response.json();

        if (!response.ok) {
          setMessage(
            result.error || "Could not update banner image."
          );
          return;
        }

        setForm((v: any) => ({
          ...v,
          image: newImage,
        }));

        await load();

        setMessage(
          "Image updated! All existing banner details remain unchanged."
        );
      } else {
        // New banner: image upload does not require any text.
        setForm((v: any) => ({
          ...v,
          image: newImage,
        }));

        setMessage(
          "Image uploaded. You can add banner details whenever you want."
        );
      }
    } catch {
      setMessage("Something went wrong while uploading the image.");
    } finally {
      setBusy(false);
    }
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();

    // New banners need an image and title when they are finally saved.
    if (!form.image) {
      setMessage("Please upload a banner image first.");
      return;
    }

    if (!form.title.trim()) {
      setMessage("Please enter a title before adding a new banner.");
      return;
    }

    setBusy(true);
    setMessage("");

    try {
      const r = await fetch(
        editing
          ? `/api/admin/banners/${editing}`
          : "/api/admin/banners",
        {
          method: editing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        }
      );

      const d = await r.json();

      if (!r.ok) {
        setMessage(d.error || "Could not save banner.");
        return;
      }

      setForm(emptyBanner);
      setEditing(null);

      setMessage("Banner saved successfully.");

      await load();
    } catch {
      setMessage("Something went wrong while saving the banner.");
    } finally {
      setBusy(false);
    }
  }

  function edit(item: Banner) {
    setEditing(item.id);

    setForm({
      title: item.title,
      subtitle: item.subtitle,
      image: item.image,
      ctaLabel: item.ctaLabel,
      ctaUrl: item.ctaUrl,
      sortOrder: item.sortOrder,
      active: item.active,
    });

    setMessage("");
  }

  function clearForm() {
    setEditing(null);
    setForm(emptyBanner);
    setMessage("");
  }

  async function remove(id: string) {
    if (!confirm("Delete this banner?")) return;

    const r = await fetch(
      `/api/admin/banners/${id}`,
      { method: "DELETE" }
    );

    if (!r.ok) {
      setMessage("Could not delete banner.");
      return;
    }

    if (editing === id) {
      clearForm();
    }

    await load();
  }

  return (
    <div className="admin-panel">
      <div className="panel-head">
        <div>
          <h2>Homepage banners</h2>
          <p>
            Upload promotional slides and control their order and visibility.
          </p>
        </div>
      </div>

      <form
        className="banner-admin-form"
        onSubmit={save}
        noValidate
      >
        <label>
          Banner title
          <input
            value={form.title}
            onChange={(e) =>
              setForm({
                ...form,
                title: e.target.value,
              })
            }
            placeholder="Summer appliance offers"
          />
        </label>

        <label>
          Subtitle
          <input
            value={form.subtitle}
            onChange={(e) =>
              setForm({
                ...form,
                subtitle: e.target.value,
              })
            }
            placeholder="Explore selected Haier appliances"
          />
        </label>

        <label>
          Button label
          <input
            value={form.ctaLabel}
            onChange={(e) =>
              setForm({
                ...form,
                ctaLabel: e.target.value,
              })
            }
          />
        </label>

        <label>
          Button link
          <input
            value={form.ctaUrl}
            onChange={(e) =>
              setForm({
                ...form,
                ctaUrl: e.target.value,
              })
            }
            placeholder="#shop or /products/..."
          />
        </label>

        <label>
          Display order
          <input
            type="number"
            value={form.sortOrder}
            onChange={(e) =>
              setForm({
                ...form,
                sortOrder: Number(e.target.value),
              })
            }
          />
        </label>

        <label className="check-label">
          <input
            type="checkbox"
            checked={form.active}
            onChange={(e) =>
              setForm({
                ...form,
                active: e.target.checked,
              })
            }
          />
          Active on homepage
        </label>

        <label className="span-two banner-upload">
          <ImagePlus size={17} />
          Banner image (JPG, PNG or WebP, max 5 MB)
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={busy}
            onChange={(e) => {
              const file = e.target.files?.[0];
              upload(file);
              e.target.value = "";
            }}
          />
        </label>

        {form.image && (
          <div className="banner-preview">
            <img
              src={form.image}
              alt="Banner preview"
            />
          </div>
        )}

        {message && (
          <p className="banner-message">{message}</p>
        )}

        <div className="modal-actions">
          <button
            type="button"
            className="outline-button"
            onClick={clearForm}
            disabled={busy}
          >
            Clear
          </button>

          <button
            type="submit"
            className="primary-button"
            disabled={busy || !form.image}
          >
            <Save size={16} />

            {busy
              ? "Please wait..."
              : editing
                ? "Save text changes"
                : "Add banner"}
          </button>
        </div>
      </form>

      <div className="banner-admin-list">
        {items.map((item) => (
          <article key={item.id}>
            <img src={item.image} alt="" />

            <div>
              <b>{item.title}</b>
              <small>{item.subtitle}</small>
              <small>
                Order: {item.sortOrder} ·{" "}
                {item.active ? "Active" : "Hidden"}
              </small>
            </div>

            <button
              type="button"
              className="outline-button"
              onClick={() => edit(item)}
            >
              Edit
            </button>

            <button
              type="button"
              className="icon-button"
              onClick={() => remove(item.id)}
              aria-label="Delete banner"
            >
              <Trash2 size={16} />
            </button>
          </article>
        ))}

        {items.length === 0 && (
          <p className="empty-admin">
            No banners yet. Add your first promotional banner above.
          </p>
        )}
      </div>
    </div>
  );
}

type Review = {
  id: string;
  reviewer: string;
  rating: number;
  title: string;
  body: string;
  status: string;
  product: {
    name: string;
    model: string;
  };
};

export function AdminReviewManager() {
  const [items, setItems] = useState<Review[]>([]);
  const [message, setMessage] = useState("");

  async function load() {
    const r = await fetch("/api/admin/reviews");

    if (r.status === 401) {
      location.href = "/admin";
      return;
    }

    if (r.ok) {
      setItems(await r.json());
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function update(
    item: Review,
    patch: Partial<Review>
  ) {
    const next = {
      ...item,
      ...patch,
    };

    const r = await fetch(
      `/api/admin/reviews/${item.id}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          reviewer: next.reviewer,
          rating: next.rating,
          title: next.title,
          body: next.body,
          status: next.status,
        }),
      }
    );

    if (!r.ok) {
      setMessage(
        "Could not update review. Check that the name and review are valid."
      );
      return;
    }

    setMessage("Review updated.");
    load();
  }

  async function remove(id: string) {
    if (!confirm("Delete this review permanently?")) return;

    await fetch(
      `/api/admin/reviews/${id}`,
      { method: "DELETE" }
    );

    load();
  }

  return (
    <div className="admin-panel">
      <div className="panel-head">
        <div>
          <h2>Product reviews</h2>
          <p>
            Review customer submissions, edit the displayed name and text,
            then approve them.
          </p>
        </div>
      </div>

      {message && (
        <p className="banner-message">{message}</p>
      )}

      {items.length === 0 ? (
        <p className="empty-admin">
          No customer reviews have been submitted yet.
        </p>
      ) : (
        items.map((item) => (
          <article
            className="review-admin-row"
            key={item.id}
          >
            <div className="review-admin-meta">
              <b>
                {item.product.name} · {item.product.model}
              </b>

              <span>
                {Array.from(
                  { length: 5 },
                  (_, i) => (
                    <Star
                      key={i}
                      size={14}
                      fill={
                        i < item.rating
                          ? "currentColor"
                          : "none"
                      }
                    />
                  )
                )}
              </span>

              <small>Status: {item.status}</small>
            </div>

            <label>
              Reviewer name
              <input
                defaultValue={item.reviewer}
                onBlur={(e) => {
                  if (e.target.value !== item.reviewer) {
                    update(item, {
                      reviewer: e.target.value,
                    });
                  }
                }}
              />
            </label>

            <label>
              Review title
              <input
                defaultValue={item.title}
                onBlur={(e) => {
                  if (e.target.value !== item.title) {
                    update(item, {
                      title: e.target.value,
                    });
                  }
                }}
              />
            </label>

            <label>
              Review text
              <textarea
                defaultValue={item.body}
                onBlur={(e) => {
                  if (e.target.value !== item.body) {
                    update(item, {
                      body: e.target.value,
                    });
                  }
                }}
              />
            </label>

            <div className="review-admin-actions">
              <button
                type="button"
                className="outline-button"
                onClick={() =>
                  update(item, {
                    status: "APPROVED",
                  })
                }
              >
                Approve & publish
              </button>

              <button
                type="button"
                className="outline-button"
                onClick={() =>
                  update(item, {
                    status: "REJECTED",
                  })
                }
              >
                Reject
              </button>

              <button
                type="button"
                className="icon-button"
                onClick={() => remove(item.id)}
                aria-label="Delete review"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </article>
        ))
      )}
    </div>
  );
}

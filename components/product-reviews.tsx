"use client";
import { useEffect, useState } from "react";
import { Star } from "lucide-react";
type Review = { id: string; reviewer: string; rating: number; title: string; body: string; createdAt: string };
export default function ProductReviews({ productId }: { productId: string }) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [form, setForm] = useState({ reviewer: "", rating: 5, title: "", body: "" });
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function load() { const r = await fetch(`/api/products/${productId}/reviews`); if (r.ok) setReviews(await r.json()); }
  useEffect(() => { load(); }, [productId]);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMessage("");
    const r = await fetch(`/api/products/${productId}/reviews`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    const d = await r.json(); setBusy(false);
    if (!r.ok) { setMessage(d.error || "Could not submit review."); return; }
    setMessage(d.message || "Your review is awaiting approval."); setForm({ reviewer: "", rating: 5, title: "", body: "" });
  }
  return <section className="product-reviews" id="reviews">
    <div className="eyebrow">CUSTOMER FEEDBACK</div><h2>Reviews & ratings</h2>
    {reviews.length ? <div className="public-review-list">{reviews.map(r => <article key={r.id}><div className="review-stars">{Array.from({ length: 5 }, (_, i) => <Star key={i} size={15} fill={i < r.rating ? "currentColor" : "none"}/>)}</div><b>{r.title || "Customer review"}</b><p>{r.body}</p><small>{r.reviewer} · {new Date(r.createdAt).toLocaleDateString()}</small></article>)}</div> : <p className="reviews-empty">No approved reviews yet. Be the first to share your experience.</p>}
    <form className="review-submit-form" onSubmit={submit}><h3>Write a product review</h3><label>Your name<input required minLength={2} maxLength={60} value={form.reviewer} onChange={e => setForm({ ...form, reviewer: e.target.value })}/></label><label>Rating<select value={form.rating} onChange={e => setForm({ ...form, rating: Number(e.target.value) })}><option value={5}>5 - Excellent</option><option value={4}>4 - Very good</option><option value={3}>3 - Good</option><option value={2}>2 - Fair</option><option value={1}>1 - Poor</option></select></label><label>Review title<input maxLength={100} value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Optional"/></label><label>Your review<textarea required minLength={10} maxLength={1200} value={form.body} onChange={e => setForm({ ...form, body: e.target.value })} placeholder="Share your experience with this product"/></label><button className="primary-button" disabled={busy}>{busy ? "Submitting..." : "Submit review"}</button>{message && <p className="review-message">{message}</p>}<small>Reviews are checked by our team before appearing publicly.</small></form>
  </section>;
}

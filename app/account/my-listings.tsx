"use client";

import { useEffect, useState } from "react";

type Listing = {
  id: string;
  kind: "product" | "service" | "job";
  category_slug: string;
  title: string;
  governorate_slug: string;
  city: string | null;
  status: string;
  created_at: string;
};

const typeLabels: Record<Listing["kind"], string> = {
  product: "منتج",
  service: "خدمة",
  job: "عمل"
};

export default function MyListings() {
  const [items, setItems] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [deletingId, setDeletingId] = useState("");

  const loadListings = () => fetch("/api/listings", { cache: "no-store" })
      .then(async response => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error === "marketplace_backend_not_configured" ? "قاعدة البيانات لم تُربط بالموقع بعد." : data.error === "authentication_required" ? "سجّل الدخول لعرض إعلاناتك." : data.error || "تعذر تحميل الإعلانات.");
        return data as { listings: Listing[] };
      })
      .then(data => {
        if (active) setItems(data.listings);
      })
      .catch(error => {
        if (active) setMessage(error instanceof Error ? error.message : "تعذر تحميل الإعلانات.");
      })
      .finally(() => setLoading(false));

  useEffect(() => { loadListings(); }, []);

  const deleteDraft = async (id: string) => {
    if (!window.confirm("هل تريد حذف هذه المسودة نهائياً؟")) return;
    setDeletingId(id);
    setMessage("");
    try {
      const response = await fetch(`/api/listings/${id}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "تعذر حذف المسودة.");
      setItems(current => current.filter(item => item.id !== id));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "تعذر حذف المسودة.");
    } finally {
      setDeletingId("");
    }
  };

  return (
    <section className="account-listings">
      <h2>مسودات إعلاناتي</h2>
      {loading && <p>جارٍ تحميل إعلاناتك...</p>}
      {!loading && message && <p role="status">{message}</p>}
      {!loading && !message && items.length === 0 && <p>لا توجد إعلانات محفوظة في حسابك بعد.</p>}
      {items.length > 0 && (
        <ul>
          {items.map(item => (
            <li key={item.id}>
              <strong>{item.title}</strong>
              <span>{typeLabels[item.kind]} · {item.governorate_slug}{item.city ? ` · ${item.city}` : ""}</span>
              <small>مسودة خاصة — غير منشورة</small>
              <button type="button" className="delete-draft" onClick={() => deleteDraft(item.id)} disabled={deletingId === item.id}>{deletingId === item.id ? "جارٍ الحذف..." : "حذف المسودة"}</button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

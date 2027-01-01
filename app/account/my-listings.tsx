"use client";

import { useEffect, useState } from "react";

type Listing = {
  id: string;
  kind: "product" | "service" | "job";
  category_slug: string;
  title: string;
  governorate_slug: string;
  city: string | null;
  status: "draft" | "pending_review" | "published" | "rejected" | "archived" | string;
  created_at: string;
};

const statusLabels: Record<string, string> = {
  draft: "مسودة خاصة — غير منشورة",
  pending_review: "قيد المراجعة — غير منشور",
  published: "منشور",
  rejected: "مرفوض — يحتاج إلى تعديل",
  archived: "مؤرشف"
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
  const [submittingId, setSubmittingId] = useState("");
  const submissionEnabled = process.env.NEXT_PUBLIC_LISTING_SUBMISSION_ENABLED === "true";

  const loadListings = () => fetch("/api/listings", { cache: "no-store" })
      .then(async response => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error === "marketplace_backend_not_configured" ? "قاعدة البيانات لم تُربط بالموقع بعد." : data.error === "authentication_required" ? "سجّل الدخول لعرض إعلاناتك." : data.error || "تعذر تحميل الإعلانات.");
        return data as { listings: Listing[] };
      })
      .then(data => {
        setItems(data.listings);
        setMessage("");
      })
      .catch(error => {
        setMessage(error instanceof Error ? error.message : "تعذر تحميل الإعلانات.");
      })
      .finally(() => setLoading(false));

  useEffect(() => { loadListings(); }, []);

  const submitForReview = async (id: string) => {
    if (!submissionEnabled) return;
    setSubmittingId(id);
    setMessage("");
    try {
      const response = await fetch(`/api/listings/${id}/submit`, { method: "POST" });
      const data = await response.json();
      if (!response.ok) {
        const validationMessage = data.error === "listing_needs_changes"
          ? "أكمل الحقول المطلوبة وصحح الأخطاء قبل الإرسال للمراجعة."
          : data.error === "draft_changed_retry"
            ? "تم تعديل المسودة. حدّث الصفحة ثم حاول مجدداً."
            : data.error || "تعذر إرسال الإعلان للمراجعة.";
        throw new Error(validationMessage);
      }
      setItems(current => current.map(item => item.id === id ? { ...item, status: "pending_review" } : item));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "تعذر إرسال الإعلان للمراجعة.");
    } finally {
      setSubmittingId("");
    }
  };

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
      <h2>إعلاناتي</h2>
      {loading && <p>جارٍ تحميل إعلاناتك...</p>}
      {!loading && message && <p role="status">{message}</p>}
      {!loading && !message && items.length === 0 && <p>لا توجد إعلانات محفوظة في حسابك بعد.</p>}
      {items.length > 0 && (
        <ul>
          {items.map(item => (
            <li key={item.id}>
              <strong>{item.title}</strong>
              <span>{typeLabels[item.kind]} · {item.governorate_slug}{item.city ? ` · ${item.city}` : ""}</span>
              <small>{statusLabels[item.status] || "حالة الإعلان غير معروفة"}</small>
              <small>تاريخ الإضافة: {new Intl.DateTimeFormat("ar-TN", { dateStyle: "medium" }).format(new Date(item.created_at))}</small>
              {item.status === "draft" && <><button type="button" className="submit-review" onClick={() => submitForReview(item.id)} disabled={!submissionEnabled || submittingId === item.id || deletingId === item.id}>{submittingId === item.id ? "جارٍ الإرسال..." : submissionEnabled ? "إرسال للمراجعة" : "الإرسال للمراجعة غير متاح بعد"}</button>{!submissionEnabled && <small>سيُفعّل بعد تطبيق تحديث قاعدة البيانات واختباره.</small>}<button type="button" className="delete-draft" onClick={() => deleteDraft(item.id)} disabled={deletingId === item.id || submittingId === item.id}>{deletingId === item.id ? "جارٍ الحذف..." : "حذف المسودة"}</button></>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

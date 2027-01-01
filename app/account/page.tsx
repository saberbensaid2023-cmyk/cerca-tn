import Link from "next/link";
import { Suspense } from "react";
import { getAuth } from "../../lib/auth/server";
import SignOutButton from "./sign-out-button";
import MyListings from "./my-listings";

async function AccountStatus() {
  let session: Awaited<ReturnType<ReturnType<typeof getAuth>["getSession"]>>["data"] | null = null;
  let configured = true;

  try {
    const result = await getAuth().getSession();
    session = result.data ?? null;
  } catch {
    configured = false;
  }

  if (!configured) {
    return (
      <section className="auth-card">
        <h1>الحسابات قيد الإعداد</h1>
        <p>لم يتم بعد ربط إعدادات المصادقة بخادم الموقع. لم يتم حفظ أي بيانات حساب على هذا الموقع.</p>
        <Link className="auth-home" href="/">العودة إلى الصفحة الرئيسية</Link>
      </section>
    );
  }

  if (!session?.user) {
    return (
      <section className="auth-card">
        <h1>حسابك في Cerca</h1>
        <p>سجّل الدخول أو أنشئ حساباً للانضمام إلى السوق.</p>
        <p><Link href="/auth/sign-in">تسجيل الدخول</Link></p>
        <p><Link href="/auth/sign-up">إنشاء حساب جديد</Link></p>
        <Link className="auth-home" href="/">العودة إلى الصفحة الرئيسية</Link>
      </section>
    );
  }

  return (
    <section className="auth-card">
      <span className="kicker">حساب Cerca</span>
      <h1>مرحباً، {session.user.name || "بك"}</h1>
      <p>{session.user.email}</p>
      <p>تم التحقق من جلسة الدخول. يمكنك حفظ مسوداتك الخاصة؛ نشر الإعلانات سيظل معطلاً حتى اكتمال المراجعة والحماية.</p>
      <MyListings />
      <SignOutButton />
      <Link className="auth-home" href="/">العودة إلى السوق</Link>
    </section>
  );
}

export default function AccountPage() {
  return (
    <main className="site auth-page" dir="rtl" lang="ar">
      <header className="topbar">
        <Link className="brand" href="/"><span className="brand-mark">C</span><span>Cerca<span className="dot">.tn</span></span></Link>
      </header>
      <Suspense fallback={<section className="auth-card"><p>جارٍ التحقق من الحساب...</p></section>}>
        <AccountStatus />
      </Suspense>
    </main>
  );
}

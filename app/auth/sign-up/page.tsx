"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { authClient } from "../../../lib/auth/client";

export default function SignUpPage() {
  const [language, setLanguage] = useState<"ar" | "fr">("ar");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const ar = language === "ar";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await authClient.signUp.email({ name: name.trim(), email: email.trim(), password });
      if (result.error) throw new Error(result.error.message || "Sign-up failed");
      window.location.assign("/");
    } catch {
      setError(ar ? "تعذر إنشاء الحساب. تحقق من البيانات وحاول ببريد إلكتروني آخر إذا كان مسجلاً." : "Création impossible. Vérifiez les informations ou essayez une autre adresse e-mail.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="site auth-page" dir={ar ? "rtl" : "ltr"} lang={language}>
      <header className="topbar">
        <Link className="brand" href="/"><span className="brand-mark">C</span><span>Cerca<span className="dot">.tn</span></span></Link>
        <button className="lang" type="button" onClick={() => setLanguage(ar ? "fr" : "ar")}>{ar ? "FR" : "عربي"}</button>
      </header>
      <section className="auth-card">
        <span className="kicker">{ar ? "انضم إلى Cerca" : "Rejoignez Cerca"}</span>
        <h1>{ar ? "إنشاء حساب" : "Créer un compte"}</h1>
        <p>{ar ? "أنشئ حساباً لتتمكن لاحقاً من إدارة إعلاناتك." : "Créez un compte pour gérer vos annonces."}</p>
        <form className="auth-form" onSubmit={submit}>
          <label>{ar ? "الاسم" : "Nom"}
            <input type="text" autoComplete="name" minLength={2} maxLength={80} required value={name} onChange={event => setName(event.target.value)} />
          </label>
          <label>{ar ? "البريد الإلكتروني" : "Adresse e-mail"}
            <input type="email" autoComplete="email" required value={email} onChange={event => setEmail(event.target.value)} />
          </label>
          <label>{ar ? "كلمة المرور (8 أحرف على الأقل)" : "Mot de passe (8 caractères minimum)"}
            <input type="password" autoComplete="new-password" minLength={8} required value={password} onChange={event => setPassword(event.target.value)} />
          </label>
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="search-btn auth-submit" type="submit" disabled={busy}>{busy ? (ar ? "جارٍ إنشاء الحساب..." : "Création...") : (ar ? "إنشاء الحساب" : "Créer le compte")}</button>
        </form>
        <p className="auth-switch">{ar ? "لديك حساب بالفعل؟" : "Vous avez déjà un compte ?"} <Link href="/auth/sign-in">{ar ? "تسجيل الدخول" : "Se connecter"}</Link></p>
        <Link className="auth-home" href="/">{ar ? "العودة إلى الصفحة الرئيسية" : "Retour à l’accueil"}</Link>
      </section>
    </main>
  );
}

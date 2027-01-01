"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { authClient } from "../../../lib/auth/client";

export default function SignInPage() {
  const [language, setLanguage] = useState<"ar" | "fr">("ar");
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
      const result = await authClient.signIn.email({ email: email.trim(), password });
      if (result.error) throw result.error;
      window.location.assign("/account");
    } catch {
      setError(ar ? "تعذر تسجيل الدخول. تحقق من البريد وكلمة المرور وحاول مجدداً." : "Connexion impossible. Vérifiez votre e-mail et votre mot de passe.");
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
        <span className="kicker">{ar ? "مرحباً بعودتك" : "Bon retour"}</span>
        <h1>{ar ? "تسجيل الدخول" : "Connexion"}</h1>
        <p>{ar ? "ادخل إلى حسابك لمتابعة إعلاناتك." : "Connectez-vous pour retrouver vos annonces."}</p>
        <form className="auth-form" onSubmit={submit}>
          <label>{ar ? "البريد الإلكتروني" : "Adresse e-mail"}
            <input type="email" autoComplete="email" required value={email} onChange={event => setEmail(event.target.value)} />
          </label>
          <label>{ar ? "كلمة المرور" : "Mot de passe"}
            <input type="password" autoComplete="current-password" required value={password} onChange={event => setPassword(event.target.value)} />
          </label>
          <p className="auth-switch"><Link href="/auth/forgot-password">{ar ? "نسيت كلمة المرور؟" : "Mot de passe oublié ?"}</Link></p>
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="search-btn auth-submit" type="submit" disabled={busy}>{busy ? (ar ? "جارٍ الدخول..." : "Connexion...") : (ar ? "دخول" : "Se connecter")}</button>
        </form>
        <p className="auth-switch">{ar ? "ليس لديك حساب؟" : "Vous n’avez pas de compte ?"} <Link href="/auth/sign-up">{ar ? "إنشاء حساب" : "Créer un compte"}</Link></p>
        <Link className="auth-home" href="/">{ar ? "العودة إلى الصفحة الرئيسية" : "Retour à l’accueil"}</Link>
      </section>
    </main>
  );
}

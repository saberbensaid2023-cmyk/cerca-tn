"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { authClient } from "../../../lib/auth/client";

export default function ForgotPasswordPage() {
  const [language, setLanguage] = useState<"ar" | "fr">("ar");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const ar = language === "ar";

  async function sendCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError(""); setSuccess("");
    try {
      const result = await authClient.forgetPassword.emailOtp({ email: email.trim() });
      if (result.error) throw result.error;
      setStep("code");
      setSuccess(ar ? "إذا كان هذا البريد مرتبطاً بحساب، فسيصلك رمز إعادة التعيين. تحقق أيضاً من الرسائل غير المرغوب فيها." : "Si cette adresse est associée à un compte, vous recevrez un code. Vérifiez aussi les courriers indésirables.");
    } catch {
      setError(ar ? "تعذر إرسال الرمز الآن. تحقق من البريد وحاول مجدداً بعد قليل." : "Impossible d’envoyer le code. Vérifiez l’adresse et réessayez plus tard.");
    } finally { setBusy(false); }
  }

  async function resetPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(""); setSuccess("");
    if (password.length < 8) {
      setError(ar ? "كلمة المرور يجب أن تحتوي على 8 أحرف على الأقل." : "Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }
    if (password !== confirmPassword) {
      setError(ar ? "كلمتا المرور غير متطابقتين." : "Les mots de passe ne correspondent pas.");
      return;
    }
    setBusy(true);
    try {
      const result = await authClient.emailOtp.resetPassword({ email: email.trim(), otp: otp.trim(), password });
      if (result.error) throw result.error;
      setSuccess(ar ? "تم تغيير كلمة المرور بنجاح. يمكنك الآن تسجيل الدخول." : "Mot de passe modifié. Vous pouvez maintenant vous connecter.");
      setTimeout(() => window.location.assign("/auth/sign-in"), 1600);
    } catch {
      setError(ar ? "الرمز غير صحيح أو انتهت صلاحيته. اطلب رمزاً جديداً وحاول مرة أخرى." : "Code incorrect ou expiré. Demandez un nouveau code et réessayez.");
    } finally { setBusy(false); }
  }

  return (
    <main className="site auth-page" dir={ar ? "rtl" : "ltr"} lang={language}>
      <header className="topbar">
        <Link className="brand" href="/"><span className="brand-mark">C</span><span>Cerca<span className="dot">.tn</span></span></Link>
        <button className="lang" type="button" onClick={() => setLanguage(ar ? "fr" : "ar")}>{ar ? "FR" : "عربي"}</button>
      </header>
      <section className="auth-card">
        <span className="kicker">{ar ? "استعادة الحساب" : "Récupération du compte"}</span>
        <h1>{ar ? "نسيت كلمة المرور؟" : "Mot de passe oublié ?"}</h1>
        <p>{step === "email" ? (ar ? "أدخل بريدك الإلكتروني لنرسل لك رمز إعادة التعيين." : "Saisissez votre adresse e-mail pour recevoir un code de réinitialisation.") : (ar ? "أدخل الرمز الذي وصلك، ثم اختر كلمة مرور جديدة." : "Saisissez le code reçu, puis choisissez un nouveau mot de passe.")}</p>
        {step === "email" ? (
          <form className="auth-form" onSubmit={sendCode}>
            <label>{ar ? "البريد الإلكتروني" : "Adresse e-mail"}<input type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>
            <button className="search-btn auth-submit" type="submit" disabled={busy}>{busy ? (ar ? "جارٍ الإرسال..." : "Envoi...") : (ar ? "إرسال رمز الاستعادة" : "Envoyer le code")}</button>
          </form>
        ) : (
          <form className="auth-form" onSubmit={resetPassword}>
            <label>{ar ? "رمز التحقق (6 أرقام)" : "Code de vérification (6 chiffres)"}<input inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))} /></label>
            <label>{ar ? "كلمة المرور الجديدة" : "Nouveau mot de passe"}<input type="password" autoComplete="new-password" minLength={8} required value={password} onChange={e => setPassword(e.target.value)} /></label>
            <label>{ar ? "تأكيد كلمة المرور" : "Confirmer le mot de passe"}<input type="password" autoComplete="new-password" minLength={8} required value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} /></label>
            <button className="search-btn auth-submit" type="submit" disabled={busy}>{busy ? (ar ? "جارٍ التغيير..." : "Modification...") : (ar ? "تغيير كلمة المرور" : "Changer le mot de passe")}</button>
            <button className="lang" type="button" disabled={busy} onClick={() => { setStep("email"); setOtp(""); setPassword(""); setConfirmPassword(""); setSuccess(""); setError(""); }}>{ar ? "إرسال رمز جديد" : "Renvoyer un code"}</button>
          </form>
        )}
        {error && <p className="auth-error" role="alert">{error}</p>}
        {success && <p className="auth-success" role="status">{success}</p>}
        <p className="auth-switch"><Link href="/auth/sign-in">{ar ? "العودة إلى تسجيل الدخول" : "Retour à la connexion"}</Link></p>
      </section>
    </main>
  );
}

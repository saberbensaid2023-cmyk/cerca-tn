"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { authClient } from "../../../lib/auth/client";

type Step = "email" | "code" | "password";

export default function ForgotPasswordPage() {
  const [language, setLanguage] = useState<"ar" | "fr">("ar");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [step, setStep] = useState<Step>("email");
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
      setSuccess(ar ? "أرسلنا رسالة إلى بريدك. افتح تطبيق البريد، وانسخ رمز التحقق المكوّن من 6 أرقام (لا يوجد رابط للضغط عليه). تنتهي صلاحيته خلال 10 دقائق." : "Un e-mail a été envoyé. Ouvrez votre messagerie et copiez le code à 6 chiffres (aucun lien à cliquer). Il expire dans 10 minutes.");
    } catch {
      setError(ar ? "تعذر إرسال الرمز الآن. تحقق من البريد وحاول مجدداً بعد قليل." : "Impossible d’envoyer le code. Vérifiez l’adresse et réessayez plus tard.");
    } finally { setBusy(false); }
  }

  async function resendCode() {
    setBusy(true); setError(""); setSuccess(""); setOtp("");
    try {
      const result = await authClient.forgetPassword.emailOtp({ email: email.trim() });
      if (result.error) throw result.error;
      setSuccess(ar ? "أرسلنا رمزاً جديداً. افتح بريدك الإلكتروني وخذ الرمز المكوّن من 6 أرقام؛ لا تحتاج إلى الضغط على رابط." : "Un nouveau code a été envoyé. Ouvrez votre e-mail et utilisez le code à 6 chiffres ; aucun lien n’est nécessaire.");
    } catch {
      setError(ar ? "تعذر إرسال رمز جديد. حاول بعد قليل." : "Impossible d’envoyer un nouveau code. Réessayez plus tard.");
    } finally { setBusy(false); }
  }

  async function verifyCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError(""); setSuccess("");
    try {
      const result = await authClient.emailOtp.checkVerificationOtp({
        email: email.trim(),
        otp: otp.trim(),
        type: "forget-password",
      });
      if (result.error || !result.data?.success) throw result.error ?? new Error("Invalid OTP");
      setStep("password");
      setSuccess(ar ? "تم التحقق من الرمز. يمكنك الآن اختيار كلمة مرور جديدة." : "Code vérifié. Vous pouvez maintenant choisir un nouveau mot de passe.");
    } catch {
      setError(ar ? "الرمز غير صحيح أو انتهت صلاحيته. تحقق منه أو اطلب رمزاً جديداً." : "Code incorrect ou expiré. Vérifiez-le ou demandez un nouveau code.");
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
      setError(ar ? "تعذر تغيير كلمة المرور. قد يكون الرمز منتهياً أو مستعملاً؛ اطلب رمزاً جديداً." : "Impossible de modifier le mot de passe. Le code a peut-être expiré ou été utilisé ; demandez-en un nouveau.");
    } finally { setBusy(false); }
  }

  const title = step === "email"
    ? (ar ? "أدخل بريدك الإلكتروني لنرسل رمز الاستعادة." : "Saisissez votre e-mail pour recevoir un code.")
    : step === "code"
      ? (ar ? "أدخل رمز التحقق الذي وصل إلى بريدك. لن تظهر خانة كلمة المرور قبل التحقق." : "Saisissez le code reçu par e-mail. Le mot de passe restera masqué jusqu’à sa vérification.")
      : (ar ? "تم التحقق من بريدك. اختر كلمة مرور جديدة." : "Votre code est vérifié. Choisissez un nouveau mot de passe.");

  return (
    <main className="site auth-page" dir={ar ? "rtl" : "ltr"} lang={language}>
      <header className="topbar">
        <Link className="brand" href="/"><span className="brand-mark">C</span><span>Cerca<span className="dot">.tn</span></span></Link>
        <button className="lang" type="button" onClick={() => setLanguage(ar ? "fr" : "ar")}>{ar ? "FR" : "عربي"}</button>
      </header>
      <section className="auth-card">
        <span className="kicker">{ar ? "استعادة الحساب" : "Récupération du compte"}</span>
        <h1>{ar ? "نسيت كلمة المرور؟" : "Mot de passe oublié ?"}</h1>
        <p>{title}</p>
        {step === "email" && (
          <form className="auth-form" onSubmit={sendCode}>
            <label>{ar ? "البريد الإلكتروني" : "Adresse e-mail"}<input type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>
            <button className="search-btn auth-submit" type="submit" disabled={busy}>{busy ? (ar ? "جارٍ الإرسال..." : "Envoi...") : (ar ? "إرسال رمز الاستعادة" : "Envoyer le code")}</button>
          </form>
        )}
        {step === "code" && (
          <form className="auth-form" onSubmit={verifyCode}>
            <p>{ar ? "انتقل الآن إلى تطبيق البريد وافتح رسالة Cerca.tn. انسخ الرمز المكوّن من 6 أرقام ثم ارجع إلى هذه الصفحة." : "Ouvrez maintenant votre messagerie, trouvez l’e-mail de Cerca.tn, copiez le code à 6 chiffres puis revenez sur cette page."}</p>
            <label>{ar ? "رمز التحقق (6 أرقام)" : "Code de vérification (6 chiffres)"}<input inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))} /></label>
            <button className="search-btn auth-submit" type="submit" disabled={busy || otp.length !== 6}>{busy ? (ar ? "جارٍ التحقق..." : "Vérification...") : (ar ? "تحقق من الرمز" : "Vérifier le code")}</button>
            <button className="lang" type="button" disabled={busy} onClick={resendCode}>{ar ? "إرسال رمز جديد" : "Renvoyer un code"}</button>
          </form>
        )}
        {step === "password" && (
          <form className="auth-form" onSubmit={resetPassword}>
            <label>{ar ? "كلمة المرور الجديدة" : "Nouveau mot de passe"}<input type="password" autoComplete="new-password" minLength={8} required value={password} onChange={e => setPassword(e.target.value)} /></label>
            <label>{ar ? "تأكيد كلمة المرور" : "Confirmer le mot de passe"}<input type="password" autoComplete="new-password" minLength={8} required value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} /></label>
            <button className="search-btn auth-submit" type="submit" disabled={busy}>{busy ? (ar ? "جارٍ التغيير..." : "Modification...") : (ar ? "تغيير كلمة المرور" : "Changer le mot de passe")}</button>
          </form>
        )}
        {error && <p className="auth-error" role="alert">{error}</p>}
        {success && <p className="auth-success" role="status">{success}</p>}
        <p className="auth-switch"><Link href="/auth/sign-in">{ar ? "العودة إلى تسجيل الدخول" : "Retour à la connexion"}</Link></p>
      </section>
    </main>
  );
}

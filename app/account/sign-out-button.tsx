"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "../../lib/auth/client";

export default function SignOutButton() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  async function signOut() {
    setBusy(true);
    setError("");
    try {
      const result = await authClient.signOut();
      if (result.error) throw result.error;
      router.replace("/auth/sign-in");
      router.refresh();
    } catch {
      setError("تعذر تسجيل الخروج. حاول مرة أخرى.");
      setBusy(false);
    }
  }

  return (
    <div>
      <button className="search-btn" type="button" onClick={signOut} disabled={busy}>
        {busy ? "جارٍ تسجيل الخروج..." : "تسجيل الخروج"}
      </button>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}

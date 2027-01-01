import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const page = await readFile(new URL("../app/auth/forgot-password/page.tsx", import.meta.url), "utf8");

test("password recovery sends an email OTP before showing the code step", () => {
  assert.ok(page.includes('authClient.forgetPassword.emailOtp({ email: email.trim() })'));
  assert.ok(page.includes('setStep("code")'));
  assert.ok(page.includes('انتقل الآن إلى تطبيق البريد'));
});

test("password fields are only rendered after OTP verification succeeds", () => {
  assert.ok(page.includes('authClient.emailOtp.checkVerificationOtp'));
  assert.ok(page.includes('type: "forget-password"'));
  assert.ok(page.includes('if (result.error || !result.data?.success)'));
  assert.ok(page.includes('{step === "password" && ('));
  assert.ok(page.includes('authClient.emailOtp.resetPassword({ email: email.trim(), otp: otp.trim(), password })'));
});

test("resend control actually requests a fresh OTP without bypassing verification", () => {
  assert.ok(page.includes("async function resendCode()"));
  assert.ok(page.includes("onClick={resendCode}"));
  assert.ok(page.includes('setOtp("")'));
  assert.ok(page.includes('setStep("password")') === false || page.indexOf('setStep("password")') > page.indexOf("async function verifyCode"));
});

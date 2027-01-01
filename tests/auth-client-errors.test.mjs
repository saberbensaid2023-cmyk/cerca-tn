import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const signIn = await readFile(new URL("../app/auth/sign-in/page.tsx", import.meta.url), "utf8");
const signUp = await readFile(new URL("../app/auth/sign-up/page.tsx", import.meta.url), "utf8");

test("sign-in handles SDK error results instead of redirecting on failed credentials", () => {
  assert.ok(signIn.includes("const result = await authClient.signIn.email"));
  assert.ok(signIn.includes("if (result.error) throw new Error"));
  assert.ok(signIn.indexOf("if (result.error)") < signIn.indexOf('window.location.assign("/")'));
});

test("sign-up handles SDK error results instead of redirecting on rejected registration", () => {
  assert.ok(signUp.includes("const result = await authClient.signUp.email"));
  assert.ok(signUp.includes("if (result.error) throw new Error"));
  assert.ok(signUp.indexOf("if (result.error)") < signUp.indexOf('window.location.assign("/")'));
});

import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const signIn = await readFile(new URL("../app/auth/sign-in/page.tsx", import.meta.url), "utf8");
const signUp = await readFile(new URL("../app/auth/sign-up/page.tsx", import.meta.url), "utf8");

test("sign-in relies on the SDK rejection path and catches failed credentials", () => {
  assert.ok(signIn.includes("await authClient.signIn.email"));
  assert.ok(signIn.includes("} catch {"));
  assert.ok(!signIn.includes("result.error"));
  assert.ok(signIn.indexOf("await authClient.signIn.email") < signIn.indexOf('window.location.assign("/")'));
});

test("sign-up relies on the SDK rejection path and catches rejected registration", () => {
  assert.ok(signUp.includes("await authClient.signUp.email"));
  assert.ok(signUp.includes("} catch {"));
  assert.ok(!signUp.includes("result.error"));
  assert.ok(signUp.indexOf("await authClient.signUp.email") < signUp.indexOf('window.location.assign("/")'));
});

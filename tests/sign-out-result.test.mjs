import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../app/account/sign-out-button.tsx", import.meta.url), "utf8");

test("sign-out checks Better Auth result before redirecting away from the account", () => {
  assert.ok(source.includes("const result = await authClient.signOut()"));
  assert.ok(source.includes("if (result.error) throw result.error;"));
  assert.ok(source.indexOf("if (result.error)") < source.indexOf('router.replace("/auth/sign-in")'));
  assert.ok(source.includes("} catch {"));
});

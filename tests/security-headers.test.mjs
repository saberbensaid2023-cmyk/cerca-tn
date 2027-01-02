import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const config = await readFile(new URL("../next.config.mjs", import.meta.url), "utf8");

test("Next.js sends baseline browser security headers on every route", () => {
  for (const [name, value] of [
    ["X-Content-Type-Options", "nosniff"],
    ["X-Frame-Options", "DENY"],
    ["Referrer-Policy", "strict-origin-when-cross-origin"],
    ["Permissions-Policy", "camera=(), microphone=(), geolocation=()"],
    ["Cross-Origin-Opener-Policy", "same-origin"]
  ]) {
    assert.ok(config.includes(`key: "${name}", value: "${value}"`), `missing security header: ${name}`);
  }
  assert.ok(config.includes('source: "/:path*"'), "headers must apply to all routes");
});

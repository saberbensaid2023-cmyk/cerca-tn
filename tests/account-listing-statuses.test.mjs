import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../app/account/my-listings.tsx", import.meta.url), "utf8");

test("account listings distinguish draft, review, published and rejected states", () => {
  for (const status of ["draft", "pending_review", "published", "rejected", "archived"]) {
    assert.ok(source.includes(status), `missing status: ${status}`);
  }
  assert.ok(source.includes('item.status === "draft" && <>'));
  assert.ok(source.includes("NEXT_PUBLIC_LISTING_SUBMISSION_ENABLED"));
  assert.ok(source.includes("if (!submissionEnabled) return"));
  assert.ok(source.includes('method: "POST"'));
  assert.ok(source.includes('status: "pending_review"'));
  assert.ok(source.includes('new Intl.DateTimeFormat("ar-TN"'));
  assert.ok(source.includes("<h2>إعلاناتي</h2>"));
});

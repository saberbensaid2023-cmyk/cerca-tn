import test from "node:test";
import assert from "node:assert/strict";
import { validateListingSubmission } from "../lib/marketplace/listing-submission.mjs";

const validListing = {
  type: "product",
  category: "vehicles",
  title: "سيارة مستعملة بحالة جيدة",
  description: "سيارة مستعملة بحالة جيدة، مع وثائقها وصيانتها الدورية.",
  governorate: "tunis"
};

function request(payload, contentType = "application/json") {
  return new Request("https://cerca.test/api/listings/validate", {
    method: "POST",
    headers: { "content-type": contentType },
    body: typeof payload === "string" ? payload : JSON.stringify(payload)
  });
}

test("accepts a valid listing but clearly does not save or publish it", async () => {
  const response = await validateListingSubmission(request(validListing));
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    ok: true,
    valid: true,
    status: "validated_not_saved",
    message: "The listing passed validation but has not been saved or published."
  });
});

test("returns field errors for an invalid listing", async () => {
  const response = await validateListingSubmission(request({ ...validListing, title: "x" }));
  const body = await response.json();
  assert.equal(response.status, 422);
  assert.equal(body.error, "validation_failed");
  assert.ok(body.fields.title);
});

test("rejects unexpected top-level fields", async () => {
  const response = await validateListingSubmission(request({ ...validListing, ownerId: "forged" }));
  const body = await response.json();
  assert.equal(response.status, 400);
  assert.equal(body.error, "unknown_fields");
  assert.deepEqual(body.fields, ["ownerId"]);
});

test("rejects non-JSON content types", async () => {
  const response = await validateListingSubmission(request(JSON.stringify(validListing), "text/plain"));
  assert.equal(response.status, 415);
});

test("rejects malformed JSON", async () => {
  const response = await validateListingSubmission(request("{broken"));
  const body = await response.json();
  assert.equal(response.status, 400);
  assert.equal(body.error, "invalid_json");
});

test("rejects request bodies above the bounded JSON limit", async () => {
  const oversized = { ...validListing, description: "x".repeat(17 * 1024) };
  const response = await validateListingSubmission(request(oversized));
  const body = await response.json();
  assert.equal(response.status, 413);
  assert.equal(body.error, "body_too_large");
});

import { readBoundedJsonObject } from "../security/bounded-json.mjs";
import { validateListingDraft } from "./listing-draft.mjs";

const allowedFields = new Set([
  "type", "category", "title", "description", "governorate", "city",
  "price", "contractType", "salaryMin", "salaryMax", "attributes"
]);

function jsonResponse(status, payload) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store"
    }
  });
}

/**
 * Validate a listing payload at the server boundary.
 * This endpoint deliberately does not authenticate, persist, upload or publish.
 */
export async function validateListingSubmission(request) {
  const contentType = request.headers?.get?.("content-type") || "";
  if (!/^application\/json(?:\s*;|$)/i.test(contentType)) {
    return jsonResponse(415, { ok: false, error: "content_type_must_be_json" });
  }

  const parsed = await readBoundedJsonObject(request);
  if (!parsed.ok) {
    return jsonResponse(parsed.status, { ok: false, error: parsed.reason });
  }

  const unknownFields = Object.keys(parsed.value).filter(key => !allowedFields.has(key));
  if (unknownFields.length) {
    return jsonResponse(400, {
      ok: false,
      error: "unknown_fields",
      fields: unknownFields.slice(0, 20)
    });
  }

  const result = validateListingDraft(parsed.value);
  if (!result.valid) {
    return jsonResponse(422, { ok: false, error: "validation_failed", fields: result.errors });
  }

  return jsonResponse(200, {
    ok: true,
    valid: true,
    status: "validated_not_saved",
    message: "The listing passed validation but has not been saved or published."
  });
}

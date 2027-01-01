# Listing validation API

## Endpoint

`POST /api/listings/validate`

Accepts a JSON listing draft and validates it using the same domain rules as the draft form. Request bodies are read through the bounded streaming JSON reader (16 KiB default limit). Unknown top-level fields are rejected rather than silently accepted.

## Success

Returns HTTP 200 with `ok: true`, `valid: true` and `status: "validated_not_saved"`.

This response means only that the payload passed validation. It is not a saved draft, submitted listing, moderation decision or publication.

## Errors

- `415 content_type_must_be_json`: request is not JSON.
- `400 invalid_json`, `json_object_required`, `unknown_fields`, or other bounded-reader errors.
- `413 body_too_large`: request exceeds the bounded body size.
- `422 validation_failed`: domain validation failed; field errors are returned.

All responses set `Cache-Control: no-store`.

## Security and implementation boundary

This route does not authenticate users, derive ownership, write to a database, upload images, apply rate limits or publish listings. Do not treat successful validation as authorization. Before real submission, add verified server-side authentication, owner assignment from the verified identity, rate limiting, persistent storage, transactional moderation state and audit events. The route intentionally avoids accepting owner IDs, roles, status or moderation fields from clients.

const DEFAULT_MAX_BYTES = 16 * 1024;
const ABSOLUTE_MAX_BYTES = 1024 * 1024;

function failure(status, reason) {
  return { ok: false, status, reason };
}

/**
 * Read a JSON object without buffering an unbounded request body.
 * The byte limit is enforced while streaming; Content-Length is only an
 * optional early-rejection hint and is never trusted as the sole check.
 */
export async function readBoundedJsonObject(request, maxBytes = DEFAULT_MAX_BYTES) {
  if (!Number.isSafeInteger(maxBytes) || maxBytes < 1 || maxBytes > ABSOLUTE_MAX_BYTES) {
    throw new RangeError("maxBytes must be an integer between 1 byte and 1 MiB.");
  }
  if (!request || !request.body) return failure(400, "missing_body");

  const contentLength = request.headers?.get?.("content-length");
  if (contentLength && /^\d+$/.test(contentLength) && Number(contentLength) > maxBytes) {
    try { await request.body.cancel(); } catch {}
    return failure(413, "body_too_large");
  }

  const reader = request.body.getReader();
  const chunks = [];
  let totalBytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        try { await reader.cancel(); } catch {}
        return failure(413, "body_too_large");
      }
      chunks.push(value);
    }
    const bytes = new Uint8Array(totalBytes);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.byteLength;
    }
    let parsed;
    try {
      parsed = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
    } catch {
      return failure(400, "invalid_json");
    }
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return failure(400, "json_object_required");
    }
    return { ok: true, value: parsed };
  } catch {
    return failure(400, "body_read_failed");
  } finally {
    try { reader.releaseLock(); } catch {}
  }
}

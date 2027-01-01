import assert from "node:assert/strict";
import test from "node:test";
import { readBoundedJsonObject } from "../lib/security/bounded-json.mjs";

function requestWithStream(chunks, headers = {}) {
  const body = new ReadableStream({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(chunk);
      controller.close();
    }
  });
  return new Request("https://cerca.test/api/example", {
    method: "POST",
    headers,
    body,
    duplex: "half"
  });
}

test("reads a bounded UTF-8 JSON object including Arabic and French text", async () => {
  const payload = { title: "شقة للبيع", description: "Appartement à vendre" };
  const bytes = new TextEncoder().encode(JSON.stringify(payload));
  const result = await readBoundedJsonObject(requestWithStream([bytes]), bytes.byteLength);
  assert.deepEqual(result, { ok: true, value: payload });
});

test("enforces the byte limit across multiple stream chunks", async () => {
  const result = await readBoundedJsonObject(requestWithStream([
    new TextEncoder().encode('{"title":'),
    new TextEncoder().encode('"This is too long"}')
  ]), 12);
  assert.deepEqual(result, { ok: false, status: 413, reason: "body_too_large" });
});

test("rejects oversized declared bodies before reading them", async () => {
  const result = await readBoundedJsonObject(
    requestWithStream([new TextEncoder().encode("{}")], { "content-length": "500" }),
    100
  );
  assert.equal(result.status, 413);
});

test("rejects invalid JSON, arrays, null and primitive JSON values", async () => {
  for (const value of ["{broken", "[]", "null", "42", '"text"']) {
    const result = await readBoundedJsonObject(
      requestWithStream([new TextEncoder().encode(value)])
    );
    assert.equal(result.ok, false, value);
    assert.equal(result.status, 400, value);
  }
});

test("rejects malformed UTF-8 rather than silently replacing invalid bytes", async () => {
  const result = await readBoundedJsonObject(requestWithStream([
    new Uint8Array([0x7b, 0x22, 0x78, 0x22, 0x3a, 0xff, 0x7d])
  ]));
  assert.deepEqual(result, { ok: false, status: 400, reason: "invalid_json" });
});

test("rejects invalid limits and missing bodies", async () => {
  await assert.rejects(() => readBoundedJsonObject(requestWithStream([]), 0), RangeError);
  await assert.rejects(() => readBoundedJsonObject(requestWithStream([]), 1024 * 1024 + 1), RangeError);
  const missing = new Request("https://cerca.test/api/example", { method: "POST" });
  assert.deepEqual(await readBoundedJsonObject(missing), {
    ok: false, status: 400, reason: "missing_body"
  });
});

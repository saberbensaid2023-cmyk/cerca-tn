import test from "node:test";
import assert from "node:assert/strict";
import { inspectListingImage, listingImageLimits, validateListingImages } from "../lib/marketplace/listing-media.mjs";

const file = (type, bytes, size = bytes.length) => ({
  type, size, arrayBuffer: async () => Uint8Array.from(bytes).buffer
});

test("accepts JPEG, PNG and WebP only when their signatures match", async () => {
  assert.equal((await inspectListingImage(file("image/jpeg", [0xff, 0xd8, 0xff, 0xdb]))).valid, true);
  assert.equal((await inspectListingImage(file("image/png", [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).valid, true);
  assert.equal((await inspectListingImage(file("image/webp", [0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]))).valid, true);
});

test("rejects SVG, executable and unsupported MIME types", async () => {
  assert.equal((await inspectListingImage(file("image/svg+xml", [0x3c, 0x73, 0x76, 0x67]))).reason, "unsupported_image_type");
  assert.equal((await inspectListingImage(file("application/octet-stream", [0x4d, 0x5a]))).reason, "unsupported_image_type");
});

test("rejects a MIME type that does not match the actual signature", async () => {
  const result = await inspectListingImage(file("image/png", [0xff, 0xd8, 0xff]));
  assert.equal(result.valid, false);
  assert.equal(result.reason, "image_signature_mismatch");
});

test("enforces positive size and a five MiB per-image limit", async () => {
  assert.equal((await inspectListingImage(file("image/jpeg", [0xff, 0xd8, 0xff], 0))).reason, "invalid_file_size");
  assert.equal((await inspectListingImage(file("image/jpeg", [0xff, 0xd8, 0xff], listingImageLimits.maxBytesPerImage + 1))).reason, "image_too_large");
  assert.equal((await inspectListingImage(file("image/jpeg", [0xff, 0xd8, 0xff], listingImageLimits.maxBytesPerImage))).valid, true);
});

test("rejects more than eight images and reports the first invalid image", async () => {
  const good = file("image/jpeg", [0xff, 0xd8, 0xff]);
  assert.equal((await validateListingImages(Array(9).fill(good))).reason, "too_many_images");
  const result = await validateListingImages([good, file("image/png", [1, 2, 3])]);
  assert.equal(result.valid, false);
  assert.equal(result.invalidIndex, 1);
  assert.equal(result.reason, "image_signature_mismatch");
});

test("rejects unreadable files and non-array input safely", async () => {
  assert.equal((await inspectListingImage({ type: "image/jpeg", size: 3 })).reason, "file_content_unavailable");
  assert.equal((await validateListingImages(null)).reason, "invalid_image_list");
});

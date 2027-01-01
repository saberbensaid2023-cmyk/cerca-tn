export const listingImageLimits = Object.freeze({
  maxImages: 8,
  maxBytesPerImage: 5 * 1024 * 1024,
  acceptedTypes: Object.freeze(["image/jpeg", "image/png", "image/webp"])
});

function bytesFrom(value) {
  if (value instanceof Uint8Array) return value;
  if (value instanceof ArrayBuffer) return new Uint8Array(value);
  if (ArrayBuffer.isView(value)) return new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
  return null;
}

function matchesSignature(type, bytes) {
  if (!bytes) return false;
  if (type === "image/jpeg") {
    return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (type === "image/png") {
    return bytes.length >= 8 &&
      bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 &&
      bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a;
  }
  if (type === "image/webp") {
    return bytes.length >= 12 &&
      String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
      String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
  }
  return false;
}

/**
 * Checks browser File-like image metadata and its actual file signature.
 * This is a client-independent validation helper, not a server upload boundary.
 */
export async function inspectListingImage(file) {
  if (!file || typeof file !== "object") return { valid: false, reason: "invalid_file" };
  if (!listingImageLimits.acceptedTypes.includes(file.type)) {
    return { valid: false, reason: "unsupported_image_type" };
  }
  if (!Number.isSafeInteger(file.size) || file.size <= 0) {
    return { valid: false, reason: "invalid_file_size" };
  }
  if (file.size > listingImageLimits.maxBytesPerImage) {
    return { valid: false, reason: "image_too_large" };
  }
  if (typeof file.arrayBuffer !== "function") {
    return { valid: false, reason: "file_content_unavailable" };
  }
  let bytes;
  try {
    bytes = bytesFrom(await file.arrayBuffer());
  } catch {
    return { valid: false, reason: "file_read_failed" };
  }
  if (!matchesSignature(file.type, bytes)) {
    return { valid: false, reason: "image_signature_mismatch" };
  }
  return { valid: true, type: file.type, size: file.size };
}

export async function validateListingImages(files) {
  if (!Array.isArray(files)) return { valid: false, reason: "invalid_image_list", results: [] };
  if (files.length > listingImageLimits.maxImages) {
    return { valid: false, reason: "too_many_images", results: [] };
  }
  const results = [];
  for (const file of files) results.push(await inspectListingImage(file));
  const invalidIndex = results.findIndex(result => !result.valid);
  return invalidIndex === -1
    ? { valid: true, reason: null, results }
    : { valid: false, reason: results[invalidIndex].reason, invalidIndex, results };
}

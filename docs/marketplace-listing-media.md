# Cerca listing image validation

Status: tested file-inspection helper only; image upload and storage are not active.

## Current limits
- Maximum 8 images per listing.
- Maximum 5 MiB per image.
- Accept JPEG, PNG and WebP only.
- Reject SVG and all other formats.
- Check file signatures, not just the browser-supplied MIME type.

## Security boundary
`lib/marketplace/listing-media.mjs` inspects File-like objects and checks the initial file signature. This reduces accidental format mismatch and obvious MIME spoofing, but it does not prove that an image is safe to decode. A production upload endpoint must independently enforce byte limits while streaming, inspect content server-side, decode and re-encode images using a maintained image library, strip EXIF metadata where appropriate, generate safe variants, use randomized object keys, and apply private Storage policies. Never trust a browser result as authorization or as the only security check.

Do not serve user-uploaded SVG or arbitrary HTML. Do not expose private originals before moderation and publication policy allows it.

## Automated coverage
Tests cover accepted JPEG/PNG/WebP signatures, unsupported types, MIME/signature mismatch, empty and oversized files, image-count limit, unreadable content and malformed input.

import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";

const require = createRequire(import.meta.url);
const qrcode = require("../lib/reuse/agrodias/qr-generator.js");

test("reused QR generator creates a QR code for Arabic and French listing text", () => {
  const qr = qrcode(4, "M");
  qr.addData("Cerca.tn — شقة للبيع في تونس / Appartement à vendre");
  qr.make();

  assert.equal(qr.getModuleCount(), 33);
  assert.equal(typeof qr.isDark(0, 0), "boolean");
  assert.match(qr.createDataURL(4), /^data:image\/gif;base64,/);
});

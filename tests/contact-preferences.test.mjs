import test from "node:test";
import assert from "node:assert/strict";
import { buildPublicContactOptions, validateContactPreferences } from "../lib/marketplace/contact-preferences.mjs";

test("contact defaults to private internal messaging only", () => {
  const result = buildPublicContactOptions({});
  assert.equal(result.valid, true);
  assert.deepEqual(result.options, [{ type: "internal" }]);
});

test("WhatsApp requires seller opt-in and a valid phone, and creates a safe link", () => {
  const missing = validateContactPreferences({ methods: ["internal", "whatsapp"] });
  assert.equal(missing.valid, false);
  assert.equal(missing.errors.phone, "valid_phone_required_for_external_contact");

  const result = buildPublicContactOptions({
    methods: ["internal", "whatsapp"],
    phone: "22 123 456"
  }, { whatsappMessage: "مرحبا، هل الإعلان متوفر؟" });
  assert.equal(result.valid, true);
  assert.match(result.options[1].href, /^https:\/\/wa\.me\/21622123456\?text=/);
  assert.equal("phone" in result.options[1], false);
});

test("phone-call links require explicit public visibility", () => {
  const denied = validateContactPreferences({
    methods: ["phone_call"], phone: "+216 22 123 456", phoneVisibility: "private"
  });
  assert.equal(denied.valid, false);
  assert.equal(denied.errors.phoneVisibility, "phone_call_requires_explicit_public_visibility");

  const allowed = buildPublicContactOptions({
    methods: ["phone_call"], phone: "+216 22 123 456", phoneVisibility: "public"
  });
  assert.equal(allowed.valid, true);
  assert.deepEqual(allowed.options, [{ type: "phone_call", href: "tel:+21622123456" }]);
});

test("rejects unknown, duplicate and malformed contact methods", () => {
  assert.equal(validateContactPreferences({ methods: ["internal", "admin"] }).valid, false);
  assert.equal(validateContactPreferences({ methods: ["internal", "internal"] }).valid, false);
  assert.equal(validateContactPreferences({ methods: "whatsapp" }).valid, false);
});

test("message content is URL encoded and bounded", () => {
  const result = buildPublicContactOptions({
    methods: ["whatsapp"], phone: "22123456"
  }, { whatsappMessage: "x".repeat(700) });
  assert.equal(result.valid, true);
  assert.ok(result.options[0].href.length < 700);
  assert.ok(result.options[0].href.includes("?text="));
});

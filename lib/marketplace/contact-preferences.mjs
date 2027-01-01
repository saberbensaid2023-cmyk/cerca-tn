const allowedMethods = new Set(["internal", "whatsapp", "phone_call"]);
const record = value => Boolean(value) && typeof value === "object" && !Array.isArray(value);

function normalizePhone(phone, defaultCountryCode = "216") {
  if (typeof phone !== "string") return null;
  const trimmed = phone.trim();
  if (!trimmed) return null;
  const hasPlus = trimmed.startsWith("+");
  const digits = trimmed.replace(/[\s().-]/g, "").replace(/^\+/, "");
  if (!/^\d{8,15}$/.test(digits)) return null;
  const international = hasPlus || digits.startsWith(defaultCountryCode)
    ? digits
    : defaultCountryCode + digits;
  return /^\d{8,15}$/.test(international) ? international : null;
}

/**
 * Contact defaults to internal messaging only. External contact channels
 * require explicit seller opt-in and a valid phone number.
 */
export function validateContactPreferences(input) {
  const value = record(input) ? input : {};
  const errors = {};
  const methods = value.methods === undefined ? ["internal"] : value.methods;
  if (!Array.isArray(methods) || methods.length === 0 ||
      methods.some(method => !allowedMethods.has(method)) ||
      new Set(methods).size !== methods.length) {
    errors.methods = "invalid_contact_methods";
  }
  const normalizedPhone = normalizePhone(value.phone);
  if (Array.isArray(methods) && methods.some(method => method === "whatsapp" || method === "phone_call") && !normalizedPhone) {
    errors.phone = "valid_phone_required_for_external_contact";
  }
  if (value.phoneVisibility !== undefined && !["private", "public"].includes(value.phoneVisibility)) {
    errors.phoneVisibility = "invalid_phone_visibility";
  }
  if (Array.isArray(methods) && methods.includes("phone_call") && value.phoneVisibility !== "public") {
    errors.phoneVisibility = "phone_call_requires_explicit_public_visibility";
  }
  return { valid: Object.keys(errors).length === 0, errors, methods: Array.isArray(methods) ? methods : ["internal"], normalizedPhone };
}

/**
 * Produces safe, explicit contact actions for a public listing card.
 * Never returns the raw phone number as a display field.
 */
export function buildPublicContactOptions(input, { whatsappMessage = "" } = {}) {
  const checked = validateContactPreferences(input);
  if (!checked.valid) return { valid: false, errors: checked.errors, options: [] };
  const options = [];
  if (checked.methods.includes("internal")) options.push({ type: "internal" });
  if (checked.methods.includes("whatsapp")) {
    const message = typeof whatsappMessage === "string" ? whatsappMessage.slice(0, 500) : "";
    options.push({
      type: "whatsapp",
      href: "https://wa.me/" + checked.normalizedPhone + (message ? "?text=" + encodeURIComponent(message) : "")
    });
  }
  if (checked.methods.includes("phone_call") && input.phoneVisibility === "public") {
    options.push({ type: "phone_call", href: "tel:+" + checked.normalizedPhone });
  }
  return { valid: true, errors: {}, options };
}

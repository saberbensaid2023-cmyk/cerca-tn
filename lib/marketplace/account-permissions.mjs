export const accountTypes = Object.freeze(["individual", "professional"]);
export const accessRoles = Object.freeze(["member", "moderator", "admin"]);

const capabilities = Object.freeze({
  member: Object.freeze(["listing:create", "listing:manage_own", "report:create", "favorite:manage"]),
  moderator: Object.freeze(["listing:create", "listing:manage_own", "report:create", "favorite:manage", "listing:review", "report:review", "evidence:review"]),
  admin: Object.freeze(["listing:create", "listing:manage_own", "report:create", "favorite:manage", "listing:review", "report:review", "evidence:review", "account:manage_roles", "taxonomy:manage"])
});

const record = (value) => Boolean(value) && typeof value === "object" && !Array.isArray(value);

/**
 * Account type describes the user's marketplace identity; accessRole describes
 * trusted platform permissions. Never derive accessRole from accountType.
 * The server must supply an authenticated, database-backed actor object.
 */
export function validateAccountProfile(profile) {
  const value = record(profile) ? profile : {};
  const errors = {};
  if (!accountTypes.includes(value.accountType)) errors.accountType = "invalid_account_type";
  if (value.accessRole !== undefined && !accessRoles.includes(value.accessRole)) {
    errors.accessRole = "invalid_access_role";
  }
  if (value.accountType === "professional") {
    if (typeof value.businessDisplayName !== "string" || !value.businessDisplayName.trim() || value.businessDisplayName.length > 120) {
      errors.businessDisplayName = "professional_name_required";
    }
  } else if (value.businessDisplayName !== undefined && value.businessDisplayName !== null) {
    errors.businessDisplayName = "individual_cannot_set_business_name";
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function hasCapability(actor, capability) {
  if (!record(actor) || typeof actor.id !== "string" || !actor.id ||
      !accessRoles.includes(actor.accessRole)) return false;
  return capabilities[actor.accessRole].includes(capability);
}

export function canManageOwnListing(actor, listing) {
  return Boolean(record(actor) && record(listing) &&
    actor.id && actor.id === listing.ownerId &&
    hasCapability(actor, "listing:manage_own"));
}

export function canReviewListing(actor, listing) {
  if (!record(actor) || !record(listing) || !hasCapability(actor, "listing:review")) return false;
  // Separation of duties: a moderator/admin cannot review their own listing.
  return actor.id !== listing.ownerId;
}

export function canReviewReport(actor, report) {
  if (!record(actor) || !record(report) || !hasCapability(actor, "report:review")) return false;
  // A reporter cannot adjudicate their own report.
  return actor.id !== report.reporterId;
}

export function canChangeAccessRole(actor, target, nextRole) {
  if (!record(actor) || !record(target) || !hasCapability(actor, "account:manage_roles") ||
      !accessRoles.includes(nextRole)) return false;
  if (actor.id === target.id) return false;
  // Admins may grant/revoke moderator or member, but admin assignment requires
  // a separate owner-level process outside this initial policy.
  if (nextRole === "admin") return false;
  return true;
}

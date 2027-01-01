import { validateListingDraft } from "./listing-draft.mjs";

export const listingModerationStatuses = Object.freeze([
  "draft", "pending_review", "published", "paused", "rejected", "archived"
]);
export const reportReasons = Object.freeze([
  "fraud", "duplicate", "misleading", "prohibited", "spam", "other"
]);
export const reportStatuses = Object.freeze([
  "open", "triaged", "resolved", "dismissed"
]);

const moderatorRoles = new Set(["moderator", "admin"]);
const transitions = Object.freeze({
  owner: Object.freeze({
    draft: ["pending_review"],
    published: ["paused"],
    paused: ["pending_review"],
    rejected: ["draft"],
    pending_review: [],
    archived: []
  }),
  moderator: Object.freeze({
    draft: [],
    pending_review: ["published", "rejected"],
    published: ["paused", "archived"],
    paused: ["published", "archived"],
    rejected: ["draft", "archived"],
    archived: []
  })
});

const isRecord = (value) => Boolean(value) && typeof value === "object" && !Array.isArray(value);
const cleanText = (value, max) => typeof value === "string" && value.trim().length <= max;

export function canTransitionListing({ listing, actor, nextStatus } = {}) {
  if (!isRecord(listing) || !isRecord(actor) || typeof actor.id !== "string" || !actor.id) {
    return { allowed: false, reason: "invalid_actor_or_listing" };
  }
  if (!listingModerationStatuses.includes(listing.status) || !listingModerationStatuses.includes(nextStatus)) {
    return { allowed: false, reason: "invalid_status" };
  }

  const isModerator = moderatorRoles.has(actor.role);
  if (!isModerator && actor.role !== "owner") return { allowed: false, reason: "forbidden_role" };
  if (actor.role === "owner" && actor.id !== listing.ownerId) {
    return { allowed: false, reason: "not_listing_owner" };
  }
  if (actor.role === "owner" && ["published", "rejected", "archived"].includes(nextStatus)) {
    return { allowed: false, reason: "owner_cannot_set_moderation_status" };
  }

  const role = isModerator ? "moderator" : "owner";
  const allowedTargets = transitions[role][listing.status] || [];
  if (!allowedTargets.includes(nextStatus)) return { allowed: false, reason: "transition_not_allowed" };
  return { allowed: true, reason: null };
}

/**
 * Domain-level transition guard. The caller must still authenticate the actor
 * and enforce this rule on a trusted server before persisting any change.
 */
export function transitionListing({ listing, actor, nextStatus, reason, now } = {}) {
  const permission = canTransitionListing({ listing, actor, nextStatus });
  if (!permission.allowed) return { ok: false, ...permission };
  if (moderatorRoles.has(actor.role) && (!cleanText(reason, 500) || !reason.trim())) {
    return { ok: false, reason: "moderation_reason_required" };
  }
  if (now !== undefined && (!Number.isFinite(Date.parse(now)))) {
    return { ok: false, reason: "invalid_timestamp" };
  }
  const timestamp = now ?? new Date().toISOString();
  const updated = { ...listing, status: nextStatus, updatedAt: timestamp };
  if (moderatorRoles.has(actor.role)) {
    updated.reviewedAt = timestamp;
    updated.reviewedBy = actor.id;
    updated.moderationReason = reason.trim();
  }
  return {
    ok: true,
    listing: updated,
    event: {
      listingId: listing.id,
      actorId: actor.id,
      actorRole: actor.role,
      action: nextStatus,
      previousStatus: listing.status,
      nextStatus,
      reason: reason?.trim() || null,
      createdAt: timestamp
    }
  };
}

export function validateReport(input) {
  const value = isRecord(input) ? input : {};
  const errors = {};
  if (typeof value.listingId !== "string" || !value.listingId.trim() || value.listingId.length > 128) {
    errors.listingId = "A valid listing ID is required.";
  }
  if (typeof value.reporterId !== "string" || !value.reporterId.trim() || value.reporterId.length > 128) {
    errors.reporterId = "A verified reporter ID is required.";
  }
  if (!reportReasons.includes(value.reason)) errors.reason = "Choose a valid report reason.";
  if (value.details !== undefined && (!cleanText(value.details, 1000))) {
    errors.details = "Report details must be 1000 characters or fewer.";
  }
  if (value.evidenceRefs !== undefined && (
    !Array.isArray(value.evidenceRefs) || value.evidenceRefs.length > 5 ||
    value.evidenceRefs.some((ref) => typeof ref !== "string" || !ref.trim() || ref.length > 500)
  )) {
    errors.evidenceRefs = "Evidence must contain up to five valid references.";
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

/** Prevent a second active report by the same account for the same listing/reason. */
export function isDuplicateActiveReport(candidate, existingReports = []) {
  if (!isRecord(candidate) || !Array.isArray(existingReports)) return false;
  return existingReports.some((report) =>
    isRecord(report) &&
    report.listingId === candidate.listingId &&
    report.reporterId === candidate.reporterId &&
    report.reason === candidate.reason &&
    ["open", "triaged"].includes(report.status)
  );
}

export function canManageReport({ actor, report, nextStatus } = {}) {
  if (!isRecord(actor) || !moderatorRoles.has(actor.role)) {
    return { allowed: false, reason: "moderator_only" };
  }
  if (!isRecord(report) || !reportStatuses.includes(report.status) ||
      !reportStatuses.includes(nextStatus)) {
    return { allowed: false, reason: "invalid_report_or_status" };
  }
  const allowed = {
    open: ["triaged", "dismissed"],
    triaged: ["resolved", "dismissed"],
    resolved: [],
    dismissed: ["open"]
  };
  return allowed[report.status].includes(nextStatus)
    ? { allowed: true, reason: null }
    : { allowed: false, reason: "report_transition_not_allowed" };
}

/** Validate a submitted listing with the existing Cerca category schema. */
export function assessListingForReview(draft) {
  const validation = validateListingDraft(draft);
  return {
    acceptedForQueue: validation.valid,
    status: validation.valid ? "pending_review" : "draft",
    validation
  };
}

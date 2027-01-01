import test from "node:test";
import assert from "node:assert/strict";
import {
  assessListingForReview,
  canManageReport,
  canTransitionListing,
  isDuplicateActiveReport,
  transitionListing,
  validateReport
} from "../lib/marketplace/moderation.mjs";

const ownerListing = { id: "listing-1", ownerId: "owner-1", status: "draft" };
const owner = { id: "owner-1", role: "owner" };
const moderator = { id: "mod-1", role: "moderator" };

test("owner may submit own draft but cannot self-publish or review reports", () => {
  assert.equal(canTransitionListing({ listing: ownerListing, actor: owner, nextStatus: "pending_review" }).allowed, true);
  assert.equal(canTransitionListing({ listing: ownerListing, actor: owner, nextStatus: "published" }).reason, "owner_cannot_set_moderation_status");
  assert.equal(canManageReport({ actor: owner, report: { status: "open" }, nextStatus: "triaged" }).allowed, false);
});

test("owners cannot change another account's listing", () => {
  assert.equal(canTransitionListing({
    listing: ownerListing, actor: { id: "other", role: "owner" }, nextStatus: "pending_review"
  }).reason, "not_listing_owner");
});

test("moderators can publish only after review and must provide a reason", () => {
  const pending = { id: "listing-1", ownerId: "owner-1", status: "pending_review" };
  assert.equal(transitionListing({ listing: pending, actor: moderator, nextStatus: "published" }).reason, "moderation_reason_required");
  assert.equal(transitionListing({ listing: pending, actor: moderator, nextStatus: "published", reason: "   " }).reason, "moderation_reason_required");
  const result = transitionListing({
    listing: pending, actor: moderator, nextStatus: "published",
    reason: "Listing details reviewed.", now: "2027-01-01T10:00:00.000Z"
  });
  assert.equal(result.ok, true);
  assert.equal(result.listing.status, "published");
  assert.equal(result.event.previousStatus, "pending_review");
  assert.equal(result.event.actorId, "mod-1");
});

test("invalid lifecycle transitions and invalid timestamps are rejected", () => {
  assert.equal(canTransitionListing({
    listing: { ...ownerListing, status: "archived" }, actor: owner, nextStatus: "pending_review"
  }).allowed, false);
  assert.equal(transitionListing({
    listing: { ...ownerListing, status: "pending_review" }, actor: moderator,
    nextStatus: "published", reason: "Reviewed", now: "not-a-date"
  }).reason, "invalid_timestamp");
});

test("report payloads validate bounded reasons, details and evidence references", () => {
  assert.equal(validateReport({
    listingId: "l1", reporterId: "u1", reason: "fraud", details: "Suspicious payment request.",
    evidenceRefs: ["private://evidence/1"]
  }).valid, true);
  assert.equal(validateReport({ listingId: "", reporterId: "u", reason: "unknown" }).valid, false);
  assert.equal(validateReport({
    listingId: "l1", reporterId: "u1", reason: "spam", evidenceRefs: Array(6).fill("x")
  }).valid, false);
});

test("duplicate active reports are detected without suppressing a new reason", () => {
  const report = { listingId: "l1", reporterId: "u1", reason: "fraud" };
  assert.equal(isDuplicateActiveReport(report, [{ ...report, status: "open" }]), true);
  assert.equal(isDuplicateActiveReport({ ...report, reason: "spam" }, [{ ...report, status: "open" }]), false);
  assert.equal(isDuplicateActiveReport(report, [{ ...report, status: "resolved" }]), false);
});

test("report review transitions are moderator-only and stateful", () => {
  const report = { id: "r1", status: "open" };
  assert.equal(canManageReport({ actor: moderator, report, nextStatus: "triaged" }).allowed, true);
  assert.equal(canManageReport({ actor: moderator, report, nextStatus: "resolved" }).allowed, false);
  assert.equal(canManageReport({ actor: owner, report, nextStatus: "triaged" }).allowed, false);
});

test("review queue accepts only drafts passing Cerca listing validation", () => {
  const validDraft = {
    type: "product", category: "vehicles", title: "Voiture économique à vendre",
    description: "Voiture en bon état, entretien suivi et papiers disponibles.",
    governorate: "medenine", price: "18500",
    attributes: { year: 2018, mileage_km: 85000, fuel: "diesel" }
  };
  assert.equal(assessListingForReview(validDraft).status, "pending_review");
  assert.equal(assessListingForReview({ ...validDraft, title: "bad" }).status, "draft");
});

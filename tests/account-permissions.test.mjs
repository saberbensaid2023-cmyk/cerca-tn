import test from "node:test";
import assert from "node:assert/strict";
import {
  canChangeAccessRole,
  canManageOwnListing,
  canReviewListing,
  canReviewReport,
  hasCapability,
  validateAccountProfile
} from "../lib/marketplace/account-permissions.mjs";

const member = { id: "u1", accessRole: "member", accountType: "individual" };
const moderator = { id: "mod1", accessRole: "moderator", accountType: "individual" };
const admin = { id: "admin1", accessRole: "admin", accountType: "professional" };

test("marketplace account type is separate from trusted access role", () => {
  assert.equal(validateAccountProfile({ accountType: "professional", businessDisplayName: "Shop One" }).valid, true);
  assert.equal(validateAccountProfile({ accountType: "professional" }).errors.businessDisplayName, "professional_name_required");
  assert.equal(validateAccountProfile({ accountType: "individual", businessDisplayName: "Fake Shop" }).valid, false);
  assert.equal(validateAccountProfile({ accountType: "individual", accessRole: "admin" }).errors.accessRole, "access_role_server_managed");
  assert.equal(hasCapability({ id: "u", accessRole: "professional" }, "account:manage_roles"), false);
});

test("members manage only their own listings", () => {
  assert.equal(canManageOwnListing(member, { ownerId: "u1" }), true);
  assert.equal(canManageOwnListing(member, { ownerId: "u2" }), false);
  assert.equal(canManageOwnListing({ id: "u1", accessRole: "unknown" }, { ownerId: "u1" }), false);
});

test("reviewers cannot review their own listings or reports", () => {
  assert.equal(canReviewListing(moderator, { ownerId: "seller1" }), true);
  assert.equal(canReviewListing(moderator, { ownerId: "mod1" }), false);
  assert.equal(canReviewReport(moderator, { reporterId: "seller1" }), true);
  assert.equal(canReviewReport(moderator, { reporterId: "mod1" }), false);
  assert.equal(canReviewListing(member, { ownerId: "seller1" }), false);
});

test("only admins may change another account's non-admin role", () => {
  assert.equal(canChangeAccessRole(admin, { id: "u2" }, "moderator"), true);
  assert.equal(canChangeAccessRole(moderator, { id: "u2" }, "member"), false);
  assert.equal(canChangeAccessRole(admin, { id: "admin1" }, "member"), false);
  assert.equal(canChangeAccessRole(admin, { id: "u2" }, "admin"), false);
});

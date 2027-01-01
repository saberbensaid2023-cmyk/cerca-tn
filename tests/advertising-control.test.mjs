import test from "node:test";
import assert from "node:assert/strict";
import { campaignsForSite, validateCampaign } from "../lib/control-plane/advertising.mjs";

const sites = ["agrodias", "cerca"];
const valid = {
  id: "cmp-001",
  name: "Spring launch",
  status: "draft",
  format: "banner",
  placement: "home",
  siteIds: ["cerca"],
  startsAt: "2027-02-01T00:00:00.000Z",
  endsAt: "2027-02-28T23:59:59.000Z",
  destinationUrl: "https://example.tn/offer"
};

test("accepts a draft campaign assigned to a registered site", () => {
  assert.deepEqual(validateCampaign(valid, sites), { valid: true, errors: [] });
});

test("rejects empty, duplicate, or unregistered site targets", () => {
  assert.equal(validateCampaign({ ...valid, siteIds: [] }, sites).valid, false);
  assert.equal(validateCampaign({ ...valid, siteIds: ["cerca", "cerca"] }, sites).valid, false);
  assert.equal(validateCampaign({ ...valid, siteIds: ["unknown"] }, sites).valid, false);
});

test("rejects invalid date ranges and non-HTTPS destinations", () => {
  assert.equal(validateCampaign({ ...valid, endsAt: valid.startsAt }, sites).valid, false);
  assert.equal(validateCampaign({ ...valid, destinationUrl: "http://example.tn" }, sites).valid, false);
});

test("active campaigns require explicit approval", () => {
  assert.equal(validateCampaign({ ...valid, status: "active" }, sites).valid, false);
  assert.equal(validateCampaign({ ...valid, status: "active", approvedAt: "2027-01-15T12:00:00.000Z" }, sites).valid, true);
});

test("campaign lists remain scoped to the selected site", () => {
  const campaigns = [
    valid,
    { ...valid, id: "cmp-002", siteIds: ["agrodias"] },
    { ...valid, id: "cmp-003", siteIds: ["agrodias", "cerca"] }
  ];
  assert.deepEqual(campaignsForSite(campaigns, "cerca").map((item) => item.id), ["cmp-001", "cmp-003"]);
  assert.deepEqual(campaignsForSite(campaigns, "agrodias").map((item) => item.id), ["cmp-002", "cmp-003"]);
});

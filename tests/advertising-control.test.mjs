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


test("summarizes metrics only for the selected site and keeps currencies separate", async () => {
  const { summarizeCampaignMetrics } = await import("../lib/control-plane/advertising.mjs");
  const rows = [
    { siteId: "cerca", impressions: 100, clicks: 8, currency: "TND", billedMinor: 5000, collectedMinor: 4000, refundsMinor: 500 },
    { siteId: "agrodias", impressions: 900, clicks: 90, currency: "EUR", billedMinor: 9000, collectedMinor: 9000, refundsMinor: 0 },
    { siteId: "cerca", impressions: 50, clicks: 2, currency: "EUR", billedMinor: 1000, collectedMinor: 1000, refundsMinor: 0 }
  ];
  assert.deepEqual(summarizeCampaignMetrics(rows, "cerca"), {
    impressions: 150,
    clicks: 10,
    currencies: {
      TND: { billedMinor: 5000, collectedMinor: 4000, refundsMinor: 500, netCollectedMinor: 3500 },
      EUR: { billedMinor: 1000, collectedMinor: 1000, refundsMinor: 0, netCollectedMinor: 1000 }
    }
  });
  assert.deepEqual(summarizeCampaignMetrics(rows, "agrodias"), {
    impressions: 900,
    clicks: 90,
    currencies: {
      EUR: { billedMinor: 9000, collectedMinor: 9000, refundsMinor: 0, netCollectedMinor: 9000 }
    }
  });
});

test("ignores malformed metric rows without mixing them into site totals", async () => {
  const { summarizeCampaignMetrics } = await import("../lib/control-plane/advertising.mjs");
  const rows = [
    { siteId: "cerca", impressions: -1, clicks: 1, currency: "TND", billedMinor: 1, collectedMinor: 1, refundsMinor: 0 },
    { siteId: "cerca", impressions: 5, clicks: 2, currency: "tn", billedMinor: 1, collectedMinor: 1, refundsMinor: 0 }
  ];
  assert.deepEqual(summarizeCampaignMetrics(rows, "cerca"), {
    impressions: 5,
    clicks: 2,
    currencies: {}
  });
});


test("rejects impossible calendar dates even when the timestamp shape looks valid", () => {
  assert.equal(validateCampaign({ ...valid, startsAt: "2027-02-30T00:00:00.000Z" }, sites).valid, false);
});

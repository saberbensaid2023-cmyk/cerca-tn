/**
 * Pure advertising campaign rules for the future multi-site control plane.
 * No database, billing, ad network, or external site connection is implemented here.
 */

export const campaignStatuses = Object.freeze(["draft", "scheduled", "active", "paused", "ended"]);
export const campaignFormats = Object.freeze(["banner", "sponsored_listing", "category_sponsor"]);
export const campaignPlacements = Object.freeze(["home", "category", "listing_detail"]);

const isNonEmptyString = (value) => typeof value === "string" && value.trim().length > 0;
const isIsoDate = (value) => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value)) return false;
  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) && new Date(timestamp).toISOString() === value;
};

/**
 * Validate a campaign against the sites explicitly selected by the operator.
 * A campaign may target one or both sites, but site IDs must be explicit.
 */
export function validateCampaign(campaign, registeredSiteIds) {
  const errors = [];
  if (!Array.isArray(registeredSiteIds)) return { valid: false, errors: ["registered site IDs must be provided"] };
  if (!campaign || typeof campaign !== "object" || Array.isArray(campaign)) {
    return { valid: false, errors: ["campaign must be an object"] };
  }
  if (!isNonEmptyString(campaign.id)) errors.push("campaign id is required");
  if (!isNonEmptyString(campaign.name)) errors.push("campaign name is required");
  if (!campaignStatuses.includes(campaign.status)) errors.push("campaign status is invalid");
  if (!campaignFormats.includes(campaign.format)) errors.push("campaign format is invalid");
  if (!campaignPlacements.includes(campaign.placement)) errors.push("campaign placement is invalid");

  if (!Array.isArray(campaign.siteIds) || campaign.siteIds.length === 0) {
    errors.push("at least one target site is required");
  } else {
    if (new Set(campaign.siteIds).size !== campaign.siteIds.length) errors.push("target site IDs must be unique");
    for (const siteId of campaign.siteIds) {
      if (!isNonEmptyString(siteId) || !registeredSiteIds.includes(siteId)) {
        errors.push("campaign contains an unregistered target site");
        break;
      }
    }
  }

  if (!isIsoDate(campaign.startsAt)) errors.push("startsAt must be a valid ISO UTC timestamp");
  if (!isIsoDate(campaign.endsAt)) errors.push("endsAt must be a valid ISO UTC timestamp");
  if (isIsoDate(campaign.startsAt) && isIsoDate(campaign.endsAt) && Date.parse(campaign.endsAt) <= Date.parse(campaign.startsAt)) {
    errors.push("campaign end must be after its start");
  }
  if (campaign.destinationUrl !== undefined) {
    try {
      const url = new URL(campaign.destinationUrl);
      if (url.protocol !== "https:") errors.push("destination URL must use HTTPS");
    } catch {
      errors.push("destination URL must be a valid URL");
    }
  }
  if (campaign.status === "active" && campaign.approvedAt == null) {
    errors.push("an active campaign must have an approval timestamp");
  }
  if (campaign.approvedAt !== undefined && campaign.approvedAt !== null && !isIsoDate(campaign.approvedAt)) {
    errors.push("approvedAt must be a valid ISO UTC timestamp");
  }

  return { valid: errors.length === 0, errors };
}

/** Return only campaigns explicitly assigned to the selected site. */
export function campaignsForSite(campaigns, siteId) {
  if (!Array.isArray(campaigns) || !isNonEmptyString(siteId)) return [];
  return campaigns.filter((campaign) => Array.isArray(campaign.siteIds) && campaign.siteIds.includes(siteId));
}


/**
 * Summarize metrics for exactly one selected site.
 * Money is grouped by currency and stored as integer minor units to avoid
 * floating-point rounding and accidental cross-currency totals.
 */
export function summarizeCampaignMetrics(rows, siteId) {
  if (!Array.isArray(rows) || !isNonEmptyString(siteId)) {
    return { impressions: 0, clicks: 0, currencies: {} };
  }

  const summary = { impressions: 0, clicks: 0, currencies: {} };
  for (const row of rows) {
    if (!row || row.siteId !== siteId) continue;
    const impressions = row.impressions;
    const clicks = row.clicks;
    if (!Number.isSafeInteger(impressions) || impressions < 0 ||
        !Number.isSafeInteger(clicks) || clicks < 0) continue;

    summary.impressions += impressions;
    summary.clicks += clicks;

    if (typeof row.currency !== "string" || !/^[A-Z]{3}$/.test(row.currency)) continue;
    const amounts = ["billedMinor", "collectedMinor", "refundsMinor"];
    if (!amounts.every(key => Number.isSafeInteger(row[key]) && row[key] >= 0)) continue;

    const currency = summary.currencies[row.currency] ??= {
      billedMinor: 0,
      collectedMinor: 0,
      refundsMinor: 0,
      netCollectedMinor: 0
    };
    currency.billedMinor += row.billedMinor;
    currency.collectedMinor += row.collectedMinor;
    currency.refundsMinor += row.refundsMinor;
    currency.netCollectedMinor += row.collectedMinor - row.refundsMinor;
  }
  return summary;
}

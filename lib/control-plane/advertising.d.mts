export type CampaignStatus = "draft" | "scheduled" | "active" | "paused" | "ended";
export type CampaignFormat = "banner" | "sponsored_listing" | "category_sponsor";
export type CampaignPlacement = "home" | "category" | "listing_detail";

export interface AdvertisingCampaign {
  id: string;
  name: string;
  status: CampaignStatus;
  format: CampaignFormat;
  placement: CampaignPlacement;
  /** Explicit site IDs. A campaign never targets every site implicitly. */
  siteIds: readonly string[];
  startsAt: string;
  endsAt: string;
  destinationUrl?: string;
  approvedAt?: string | null;
}

export interface CampaignValidationResult {
  valid: boolean;
  errors: string[];
}

export const campaignStatuses: readonly CampaignStatus[];
export const campaignFormats: readonly CampaignFormat[];
export const campaignPlacements: readonly CampaignPlacement[];
export function validateCampaign(campaign: unknown, registeredSiteIds: readonly string[]): CampaignValidationResult;
export function campaignsForSite<T extends Pick<AdvertisingCampaign, "siteIds">>(
  campaigns: readonly T[],
  siteId: string
): T[];

export interface CampaignMetricRow {
  siteId: string;
  impressions: number;
  clicks: number;
  currency?: string;
  billedMinor?: number;
  collectedMinor?: number;
  refundsMinor?: number;
}

export interface CampaignMetricCurrencySummary {
  billedMinor: number;
  collectedMinor: number;
  refundsMinor: number;
  netCollectedMinor: number;
}

export interface CampaignMetricSummary {
  impressions: number;
  clicks: number;
  currencies: Record<string, CampaignMetricCurrencySummary>;
}

export function summarizeCampaignMetrics(
  rows: readonly CampaignMetricRow[],
  siteId: string
): CampaignMetricSummary;

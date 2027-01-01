/**
 * Type contracts for the future multi-site control plane.
 *
 * These types define boundaries only. They do not connect to, authenticate with,
 * or modify any external website.
 */

export type SiteId = string & { readonly __brand: "SiteId" };
export type UserId = string & { readonly __brand: "UserId" };
export type ResourceId = string & { readonly __brand: "ResourceId" };

export type SiteStatus = "active" | "paused" | "disconnected";
export type SiteCapability =
  | "listings.read"
  | "listings.write"
  | "content.read"
  | "content.write"
  | "users.read"
  | "users.write"
  | "settings.read"
  | "settings.write"
  | "analytics.read"
  | "advertising.read"
  | "advertising.write";

export interface ManagedSite {
  id: SiteId;
  name: string;
  baseUrl: string;
  status: SiteStatus;
  adapterKey: string;
  capabilities: readonly SiteCapability[];
  /** Display metadata only; credentials must never be stored here. */
  brand?: {
    logoUrl?: string;
    primaryColor?: string;
  };
}

export interface SiteContext {
  siteId: SiteId;
  actorId: UserId;
  requestId: string;
}

export type AdapterResult<T> =
  | { ok: true; data: T; remoteReference?: string }
  | {
      ok: false;
      code:
        | "NOT_CONNECTED"
        | "UNSUPPORTED"
        | "FORBIDDEN"
        | "NOT_FOUND"
        | "CONFLICT"
        | "RATE_LIMITED"
        | "REMOTE_ERROR";
      message: string;
      retryable: boolean;
    };

export interface ListingSummary {
  id: ResourceId;
  title: string;
  status: "draft" | "published" | "paused" | "archived";
  updatedAt: string;
}

export interface SiteAdapter {
  readonly key: string;
  readonly supportedCapabilities: readonly SiteCapability[];

  /** Every operation receives an explicit site context to prevent cross-site ambiguity. */
  listListings(
    context: SiteContext,
  ): Promise<AdapterResult<readonly ListingSummary[]>>;

  updateListing(
    context: SiteContext,
    listingId: ResourceId,
    patch: Pick<Partial<ListingSummary>, "title" | "status">,
    idempotencyKey: string,
  ): Promise<AdapterResult<ListingSummary>>;
}

export interface SitePermission {
  actorId: UserId;
  siteId: SiteId;
  capabilities: readonly SiteCapability[];
}

export interface AuditRecord {
  id: string;
  siteId: SiteId;
  actorId: UserId;
  action: string;
  resourceId?: ResourceId;
  requestId: string;
  outcome: "succeeded" | "failed";
  occurredAt: string;
}

/**
 * A command is successful only after the selected site's adapter confirms it.
 * A queued request or optimistic UI update is not a successful remote change.
 */
export interface SiteCommand<TPayload> {
  siteId: SiteId;
  actorId: UserId;
  requestId: string;
  idempotencyKey: string;
  payload: TPayload;
}

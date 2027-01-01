import { isContextAuthorized } from "./access";
import { AdapterRegistry } from "./adapter-registry";
import type {
  AuditRecord,
  ListingSummary,
  ManagedSite,
  ResourceId,
  SiteCommand,
  SiteContext,
  SitePermission,
} from "./contracts";

export interface UpdateListingPayload {
  listingId: ResourceId;
  patch: Pick<Partial<ListingSummary>, "title" | "status">;
}

export type ListingUpdateResult =
  | { ok: true; data: ListingSummary; audit: AuditRecord }
  | {
      ok: false;
      code:
        | "COMMAND_CONTEXT_MISMATCH"
        | "FORBIDDEN"
        | "ADAPTER_NOT_REGISTERED"
        | "SITE_NOT_ACTIVE"
        | "SITE_CAPABILITY_UNAVAILABLE"
        | "ADAPTER_CAPABILITY_UNAVAILABLE"
        | "ADAPTER_REJECTED";
      adapterCode?: string;
      retryable: boolean;
      audit: AuditRecord;
    };

function auditRecord(
  command: SiteCommand<UpdateListingPayload>,
  outcome: AuditRecord["outcome"],
): AuditRecord {
  return {
    id: command.requestId,
    siteId: command.siteId,
    actorId: command.actorId,
    action: "listings.update",
    resourceId: command.payload.listingId,
    requestId: command.requestId,
    outcome,
    occurredAt: new Date().toISOString(),
  };
}

/**
 * Server-side orchestration boundary for a listing update.
 *
 * The caller must authenticate the actor and load the site and permission
 * from trusted server-side sources before calling this function. The returned
 * audit record must be durably stored by the caller; this module does not
 * provide persistence, authentication, or database isolation.
 */
export async function executeListingUpdate(
  command: SiteCommand<UpdateListingPayload>,
  context: SiteContext,
  permission: SitePermission | null | undefined,
  site: ManagedSite,
  registry: AdapterRegistry,
): Promise<ListingUpdateResult> {
  const contextMatches =
    command.siteId === context.siteId &&
    command.actorId === context.actorId &&
    command.requestId === context.requestId &&
    site.id === context.siteId;

  if (!contextMatches) {
    return {
      ok: false,
      code: "COMMAND_CONTEXT_MISMATCH",
      retryable: false,
      audit: auditRecord(command, "failed"),
    };
  }

  if (!isContextAuthorized(context, permission, "listings.write")) {
    return {
      ok: false,
      code: "FORBIDDEN",
      retryable: false,
      audit: auditRecord(command, "failed"),
    };
  }

  const resolution = registry.resolve(site, "listings.write");
  if (!resolution.ok) {
    return {
      ok: false,
      code: resolution.code,
      retryable: false,
      audit: auditRecord(command, "failed"),
    };
  }

  const result = await resolution.adapter.updateListing(
    context,
    command.payload.listingId,
    command.payload.patch,
    command.idempotencyKey,
  );

  if (!result.ok) {
    return {
      ok: false,
      code: "ADAPTER_REJECTED",
      adapterCode: result.code,
      retryable: result.retryable,
      audit: auditRecord(command, "failed"),
    };
  }

  return {
    ok: true,
    data: result.data,
    audit: auditRecord(command, "succeeded"),
  };
}

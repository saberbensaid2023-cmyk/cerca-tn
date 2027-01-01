import type {
  SiteCapability,
  SiteId,
  SitePermission,
  SiteContext,
} from "./contracts";

/**
 * Checks a permission against the explicitly selected site.
 * This is a reusable policy helper, not a substitute for server-side
 * authentication, trusted identity, or database-enforced isolation.
 */
export function canAccessSite(
  permission: SitePermission | null | undefined,
  siteId: SiteId,
  capability: SiteCapability,
): boolean {
  if (!permission) return false;
  if (permission.siteId !== siteId) return false;
  return permission.capabilities.includes(capability);
}

/**
 * Rejects requests whose actor or site does not match the permission record.
 * Call only after the server has authenticated the actor and loaded the
 * permission record from a trusted source.
 */
export function isContextAuthorized(
  context: SiteContext,
  permission: SitePermission | null | undefined,
  capability: SiteCapability,
): boolean {
  if (!permission) return false;
  if (context.actorId !== permission.actorId) return false;
  return canAccessSite(permission, context.siteId, capability);
}

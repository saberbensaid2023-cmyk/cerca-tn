import { createNeonAuth } from "@neon/auth/next/server";

/**
 * Create the server-side Neon Managed Better Auth client lazily.
 * Lazy initialization keeps the public site buildable before production
 * secrets are configured in the hosting dashboard.
 */
export function getAuth() {
  const baseUrl = process.env.NEON_AUTH_BASE_URL;
  const cookieSecret = process.env.NEON_AUTH_COOKIE_SECRET;

  if (!baseUrl || !cookieSecret || cookieSecret.length < 32) {
    throw new Error("Neon Managed Auth is not configured on this server.");
  }

  return createNeonAuth({
    baseUrl,
    cookies: { secret: cookieSecret },
  });
}

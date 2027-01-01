import { neon } from "@neondatabase/serverless";

/**
 * Server-only Neon SQL client. The connection string must be configured
 * through the hosting provider's secret environment interface.
 */
export function getDatabase() {
  const connectionString = process.env.NEON_DATABASE_URL;
  if (!connectionString) {
    throw new Error("Neon database is not configured on this server.");
  }

  let parsed: URL;
  try {
    parsed = new URL(connectionString);
  } catch {
    throw new Error("Neon database connection string is invalid.");
  }

  if (!["postgres:", "postgresql:"].includes(parsed.protocol)) {
    throw new Error("Neon database connection string must use PostgreSQL.");
  }

  return neon(connectionString);
}

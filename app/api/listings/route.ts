import { getAuth } from "../../../lib/auth/server";
import { getDatabase } from "../../../lib/db/server";
import { validateListingDraft } from "../../../lib/marketplace/listing-draft.mjs";
import { readBoundedJsonObject } from "../../../lib/security/bounded-json.mjs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const allowedFields = new Set([
  "type", "category", "title", "description", "governorate",
  "city", "price", "contractType", "salaryMin", "salaryMax", "attributes"
]);

function json(status: number, payload: Record<string, unknown>) {
  return Response.json(payload, {
    status,
    headers: { "Cache-Control": "no-store" }
  });
}

function amount(value: unknown): string | null {
  if (value === undefined || value === null || value === "") return null;
  return String(value).trim().replace(",", ".");
}

async function currentUser() {
  const result = await getAuth().getSession();
  const user = result.data?.user;
  if (!user?.id) return null;
  return {
    id: user.id,
    name: typeof user.name === "string" && user.name.trim()
      ? user.name.trim().slice(0, 80)
      : "Cerca user"
  };
}

export async function GET() {
  try {
    const user = await currentUser();
    if (!user) return json(401, { error: "authentication_required" });

    const sql = getDatabase();
    const [, rows] = await sql.transaction((txn) => [
      txn`SELECT set_config('app.current_user_id', ${user.id}, true)`,
      txn`
        SELECT id, kind, category_slug, title, description, governorate_slug,
               city, price_tnd::text AS price_tnd, status, created_at, updated_at
        FROM public.listings
        WHERE owner_id = ${user.id}
        ORDER BY updated_at DESC
        LIMIT 50
      `
    ]);
    return json(200, { ok: true, listings: rows });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.includes("not configured")) {
      return json(503, { error: "marketplace_backend_not_configured" });
    }
    return json(503, { error: "marketplace_backend_unavailable" });
  }
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin) {
    return json(403, { error: "same_origin_request_required" });
  }

  const contentType = request.headers.get("content-type") || "";
  if (!/^application\/json(?:\s*;|$)/i.test(contentType)) {
    return json(415, { error: "content_type_must_be_json" });
  }

  const parsed = await readBoundedJsonObject(request);
  if (parsed.ok === false) return json(parsed.status, { error: parsed.reason });

  const unknownFields = Object.keys(parsed.value).filter(key => !allowedFields.has(key));
  if (unknownFields.length) {
    return json(400, { error: "unknown_fields", fields: unknownFields.slice(0, 20) });
  }

  const validation = validateListingDraft(parsed.value);
  if (!validation.valid) {
    return json(422, { error: "validation_failed", fields: validation.errors });
  }

  try {
    const user = await currentUser();
    if (!user) return json(401, { error: "authentication_required" });

    const input = parsed.value;
    const type = input.type as "product" | "service" | "job";
    const category = String(input.category);
    const sql = getDatabase();

    const [, rows] = await sql.transaction((txn) => [
      txn`SELECT set_config('app.current_user_id', ${user.id}, true)`,
      txn`
        WITH profile_upsert AS (
          INSERT INTO public.profiles (id, display_name)
          VALUES (${user.id}, ${user.name})
          ON CONFLICT (id) DO UPDATE
            SET display_name = EXCLUDED.display_name, updated_at = now()
          RETURNING id
        ),
        listing_insert AS (
          INSERT INTO public.listings (
            owner_id, category_slug, kind, title, description,
            price_tnd, governorate_slug, city, status
          )
          SELECT
            profile_upsert.id, ${category}, ${type}, ${String(input.title).trim()},
            ${String(input.description).trim()}, ${amount(input.price)},
            ${String(input.governorate)}, NULLIF(${typeof input.city === "string" ? input.city.trim() : ""}, ''),
            'draft'
          FROM profile_upsert
          WHERE EXISTS (
            SELECT 1 FROM public.categories
            WHERE slug = ${category} AND kind = ${type} AND is_active = true
          )
          RETURNING id
        ),
        job_insert AS (
          INSERT INTO public.job_details (
            listing_id, contract_type, salary_min_tnd, salary_max_tnd
          )
          SELECT id, ${String(input.contractType || "").trim()},
                 ${amount(input.salaryMin)}, ${amount(input.salaryMax)}
          FROM listing_insert
          WHERE ${type} = 'job'
          RETURNING listing_id
        ),
        attribute_insert AS (
          INSERT INTO public.listing_attribute_values (listing_id, attribute_id, value)
          SELECT listing_insert.id, definitions.id, supplied.value
          FROM listing_insert
          CROSS JOIN LATERAL jsonb_each(${JSON.stringify(input.attributes || {})}::jsonb)
            AS supplied(attribute_key, value)
          JOIN public.category_attributes definitions
            ON definitions.category_slug = ${category}
           AND definitions.attribute_key = supplied.attribute_key
          RETURNING listing_id
        )
        SELECT id FROM listing_insert
      `
    ]);

    if (!rows.length) {
      return json(422, { error: "category_not_available_for_listing_type" });
    }

    return json(201, {
      ok: true,
      listing: { id: rows[0].id, status: "draft" },
      message: "Listing saved as a private draft. It has not been submitted for review or published."
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.includes("not configured")) {
      return json(503, { error: "marketplace_backend_not_configured" });
    }
    return json(503, { error: "marketplace_backend_unavailable" });
  }
}

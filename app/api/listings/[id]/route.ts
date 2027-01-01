import { getAuth } from "../../../../lib/auth/server";
import { getDatabase } from "../../../../lib/db/server";
import { validateListingDraft, type ListingDraftInput } from "../../../../lib/marketplace/listing-draft.mjs";
import { readBoundedJsonObject } from "../../../../lib/security/bounded-json.mjs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const allowedFields = new Set([
  "type", "category", "title", "description", "governorate",
  "city", "price", "contractType", "salaryMin", "salaryMax", "attributes"
]);
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function json(status: number, payload: Record<string, unknown>) {
  return Response.json(payload, { status, headers: { "Cache-Control": "no-store" } });
}

function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  return Boolean(origin && origin === new URL(request.url).origin);
}

function cleanAttributes(value: unknown): unknown {
  if (!value || typeof value !== "object" || Array.isArray(value)) return value;
  return Object.fromEntries(
    Object.entries(value as Record<string, unknown>)
      .filter(([, fieldValue]) => fieldValue !== "" && fieldValue !== null && fieldValue !== undefined)
  );
}

function amount(value: unknown): string | null {
  if (value === undefined || value === null || value === "") return null;
  return String(value).trim().replace(",", ".");
}

async function currentUser() {
  const result = await getAuth().getSession();
  const user = result.data?.user;
  return user?.id ? { id: user.id } : null;
}

function backendError(error: unknown) {
  const message = error instanceof Error ? error.message : "";
  if (message.includes("not configured")) {
    return json(503, { error: "marketplace_backend_not_configured" });
  }
  return json(503, { error: "marketplace_backend_unavailable" });
}

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Context) {
  if (!sameOrigin(request)) return json(403, { error: "same_origin_request_required" });
  const contentType = (request.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
  if (contentType !== "application/json") {
    return json(415, { error: "content_type_must_be_json" });
  }

  const { id } = await context.params;
  if (!uuidPattern.test(id)) return json(400, { error: "invalid_listing_id" });

  const parsed = await readBoundedJsonObject(request);
  if ("status" in parsed) return json(parsed.status, { error: parsed.reason });
  const unknownFields = Object.keys(parsed.value).filter(key => !allowedFields.has(key));
  if (unknownFields.length) return json(400, { error: "unknown_fields", fields: unknownFields.slice(0, 20) });
  if (!Object.keys(parsed.value).length) return json(400, { error: "empty_patch" });

  try {
    const user = await currentUser();
    if (!user) return json(401, { error: "authentication_required" });
    const sql = getDatabase();

    // Read the owner's current draft first, then merge PATCH fields so omitted
    // values are preserved. updated_at is used below as an optimistic lock.
    const [, existingRows] = await sql.transaction((txn) => [
      txn`SELECT set_config('app.current_user_id', ${user.id}, true)`,
      txn`
        SELECT
          l.kind,
          l.category_slug,
          l.title,
          l.description,
          l.governorate_slug,
          l.city,
          l.price_tnd::text AS price,
          l.updated_at::text AS updated_at,
          jd.contract_type AS "contractType",
          jd.salary_min_tnd::text AS "salaryMin",
          jd.salary_max_tnd::text AS "salaryMax",
          COALESCE((
            SELECT jsonb_object_agg(ca.attribute_key, lav.value)
            FROM public.listing_attribute_values lav
            JOIN public.category_attributes ca ON ca.id = lav.attribute_id
            WHERE lav.listing_id = l.id
          ), '{}'::jsonb) AS attributes
        FROM public.listings l
        LEFT JOIN public.job_details jd ON jd.listing_id = l.id
        WHERE l.id = ${id}
          AND l.owner_id = ${user.id}
          AND l.status = 'draft'
        LIMIT 1
      `
    ]);
    const existing = existingRows[0];
    if (!existing) return json(404, { error: "draft_not_found_or_not_editable" });

    const categoryChanged = parsed.value.category !== undefined && parsed.value.category !== existing.category_slug;
    const baseAttributes = categoryChanged ? {} : (existing.attributes ?? {});
    const patchAttributes = parsed.value.attributes;
    const mergedAttributes = patchAttributes && typeof patchAttributes === "object" && !Array.isArray(patchAttributes)
      ? { ...baseAttributes, ...patchAttributes }
      : patchAttributes === undefined ? baseAttributes : patchAttributes;
    const input = cleanAttributes({
      type: existing.kind,
      category: existing.category_slug,
      title: existing.title,
      description: existing.description,
      governorate: existing.governorate_slug,
      city: existing.city ?? "",
      price: existing.price ?? "",
      contractType: existing.contractType ?? "",
      salaryMin: existing.salaryMin ?? "",
      salaryMax: existing.salaryMax ?? "",
      ...parsed.value,
      attributes: mergedAttributes
    }) as ListingDraftInput;
    const validation = validateListingDraft(input);
    if (!validation.valid) return json(422, { error: "validation_failed", fields: validation.errors });

    const type = input.type as "product" | "service" | "job";
    const category = String(input.category);
    const expectedUpdatedAt = existing.updated_at;
    const [, updated] = await sql.transaction((txn) => [
      txn`SELECT set_config('app.current_user_id', ${user.id}, true)`,
      txn`
        WITH updated AS (
          UPDATE public.listings
          SET kind = ${type},
              category_slug = ${category},
              title = ${String(input.title).trim()},
              description = ${String(input.description).trim()},
              price_tnd = ${amount(input.price)},
              governorate_slug = ${String(input.governorate)},
              city = NULLIF(${typeof input.city === "string" ? input.city.trim() : ""}, ''),
              updated_at = GREATEST(now(), updated_at + interval '1 microsecond')
          WHERE id = ${id}
            AND owner_id = ${user.id}
            AND status = 'draft'
            AND updated_at = ${expectedUpdatedAt}
            AND EXISTS (
              SELECT 1 FROM public.categories c
              WHERE c.slug = ${category} AND c.kind = ${type} AND c.is_active = true
            )
          RETURNING id
        ),
        job_delete AS (
          DELETE FROM public.job_details
          WHERE listing_id IN (SELECT id FROM updated)
            AND ${type} <> 'job'
          RETURNING listing_id
        ),
        job_upsert AS (
          INSERT INTO public.job_details (listing_id, contract_type, salary_min_tnd, salary_max_tnd)
          SELECT id, ${String(input.contractType || "").trim()},
                 ${amount(input.salaryMin)}, ${amount(input.salaryMax)}
          FROM updated
          WHERE ${type} = 'job'
          ON CONFLICT (listing_id) DO UPDATE SET
            contract_type = EXCLUDED.contract_type,
            salary_min_tnd = EXCLUDED.salary_min_tnd,
            salary_max_tnd = EXCLUDED.salary_max_tnd
          RETURNING listing_id
        ),
        attribute_delete AS (
          DELETE FROM public.listing_attribute_values AS lav
          USING public.category_attributes AS existing_attribute
          WHERE lav.attribute_id = existing_attribute.id
            AND lav.listing_id IN (SELECT id FROM updated)
            AND (
              existing_attribute.category_slug <> ${category}
              OR NOT EXISTS (
                SELECT 1
                FROM jsonb_each(${JSON.stringify(input.attributes || {})}::jsonb) AS supplied(attribute_key, value)
                WHERE supplied.attribute_key = existing_attribute.attribute_key
              )
            )
          RETURNING lav.listing_id
        ),
        attribute_upsert AS (
          INSERT INTO public.listing_attribute_values (listing_id, attribute_id, value)
          SELECT updated.id, definitions.id, supplied.value
          FROM updated
          CROSS JOIN LATERAL jsonb_each(${JSON.stringify(input.attributes || {})}::jsonb)
            AS supplied(attribute_key, value)
          JOIN public.category_attributes definitions
            ON definitions.category_slug = ${category}
           AND definitions.attribute_key = supplied.attribute_key
          ON CONFLICT (listing_id, attribute_id) DO UPDATE
            SET value = EXCLUDED.value
          RETURNING listing_id
        )
        SELECT id FROM updated
      `
    ]);

    if (!updated.length) return json(409, { error: "draft_changed_retry" });
    return json(200, { ok: true, listing: { id, status: "draft" } });
  } catch (error) {
    return backendError(error);
  }
}

export async function DELETE(request: Request, context: Context) {
  if (!sameOrigin(request)) return json(403, { error: "same_origin_request_required" });
  const { id } = await context.params;
  if (!uuidPattern.test(id)) return json(400, { error: "invalid_listing_id" });

  try {
    const user = await currentUser();
    if (!user) return json(401, { error: "authentication_required" });
    const sql = getDatabase();
    const [, deleted] = await sql.transaction((txn) => [
      txn`SELECT set_config('app.current_user_id', ${user.id}, true)`,
      txn`
        DELETE FROM public.listings
        WHERE id = ${id}
          AND owner_id = ${user.id}
          AND status = 'draft'
        RETURNING id
      `
    ]);
    if (!deleted.length) return json(404, { error: "draft_not_found_or_not_deletable" });
    return json(200, { ok: true, deleted: true });
  } catch (error) {
    return backendError(error);
  }
}

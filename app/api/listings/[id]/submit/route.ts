import { getAuth } from "../../../../../lib/auth/server";
import { getDatabase } from "../../../../../lib/db/server";
import { validateListingDraft, type ListingDraftInput } from "../../../../../lib/marketplace/listing-draft.mjs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function json(status: number, payload: Record<string, unknown>) {
  return Response.json(payload, {
    status,
    headers: { "Cache-Control": "no-store" }
  });
}

type Context = { params: Promise<{ id: string }> };

/**
 * Moves only the authenticated owner's complete, valid private draft into the
 * moderation queue. This endpoint cannot publish a listing.
 */
export async function POST(request: Request, context: Context) {
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin) {
    return json(403, { error: "same_origin_request_required" });
  }

  const { id } = await context.params;
  if (!uuidPattern.test(id)) return json(400, { error: "invalid_listing_id" });

  try {
    const session = await getAuth().getSession();
    const userId = session.data?.user?.id;
    if (!userId) return json(401, { error: "authentication_required" });

    const sql = getDatabase();
    const [, existingRows] = await sql.transaction((txn) => [
      txn`SELECT set_config('app.current_user_id', ${userId}, true)`,
      txn`
        SELECT
          l.kind AS type,
          l.category_slug AS category,
          l.title,
          l.description,
          l.governorate_slug AS governorate,
          COALESCE(l.city, '') AS city,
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
          AND l.owner_id = ${userId}
          AND l.status = 'draft'
        LIMIT 1
      `
    ]);

    const draft = existingRows[0];
    if (!draft) return json(409, { error: "draft_not_found_or_not_submittable" });

    const validation = validateListingDraft(draft as ListingDraftInput);
    if (!validation.valid) {
      return json(422, { error: "listing_needs_changes", fields: validation.errors });
    }

    const [, rows] = await sql.transaction((txn) => [
      txn`SELECT set_config('app.current_user_id', ${userId}, true)`,
      txn`
        UPDATE public.listings
        SET status = 'pending_review',
            updated_at = GREATEST(now(), updated_at + interval '1 microsecond')
        WHERE id = ${id}
          AND owner_id = ${userId}
          AND status = 'draft'
          AND updated_at = ${draft.updated_at}
        RETURNING id, status, updated_at
      `
    ]);

    if (!rows.length) {
      return json(409, { error: "draft_changed_retry" });
    }

    return json(200, {
      ok: true,
      listing: { id: rows[0].id, status: rows[0].status },
      message: "Your listing was submitted for moderation. It is not public until approved."
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.includes("not configured")) {
      return json(503, { error: "marketplace_backend_not_configured" });
    }
    return json(503, { error: "submission_unavailable" });
  }
}

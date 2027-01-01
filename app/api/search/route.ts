import { getDatabase } from "../../../lib/db/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const allowedTypes = new Set(["product", "service", "job"]);
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function response(status: number, payload: Record<string, unknown>) {
  return Response.json(payload, {
    status,
    headers: {
      "Cache-Control": status === 200 ? "public, s-maxage=60, stale-while-revalidate=300" : "no-store"
    }
  });
}

/**
 * Public search deliberately returns published listings only.
 * Drafts and pending moderation items remain invisible through RLS and this filter.
 */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const query = (params.get("q") || "").trim().slice(0, 100);
  const category = (params.get("category") || "").trim();
  const governorate = (params.get("governorate") || "").trim();
  const type = (params.get("type") || "").trim();
  const requestedLimit = Number(params.get("limit") || 20);
  const limit = Number.isInteger(requestedLimit) ? Math.min(Math.max(requestedLimit, 1), 40) : 20;

  if (category && !slugPattern.test(category)) {
    return response(400, { error: "invalid_category" });
  }
  if (governorate && !slugPattern.test(governorate)) {
    return response(400, { error: "invalid_governorate" });
  }
  if (type && !allowedTypes.has(type)) {
    return response(400, { error: "invalid_listing_type" });
  }

  try {
    const sql = getDatabase();
    const listings = await sql`
      SELECT
        l.id, l.kind, l.category_slug, c.name_ar AS category_ar,
        c.name_fr AS category_fr, l.title, l.description,
        l.price_tnd::text AS price_tnd, l.governorate_slug,
        g.name_ar AS governorate_ar, g.name_fr AS governorate_fr,
        l.city, l.created_at,
        j.contract_type, j.salary_min_tnd::text AS salary_min_tnd,
        j.salary_max_tnd::text AS salary_max_tnd
      FROM public.listings l
      JOIN public.categories c ON c.slug = l.category_slug AND c.is_active = true
      JOIN public.governorates g ON g.slug = l.governorate_slug
      LEFT JOIN public.job_details j ON j.listing_id = l.id
      WHERE l.status = 'published'
        AND (
          ${query} = ''
          OR l.title ILIKE '%' || ${query} || '%'
          OR l.description ILIKE '%' || ${query} || '%'
          OR c.name_ar ILIKE '%' || ${query} || '%'
          OR c.name_fr ILIKE '%' || ${query} || '%'
          OR g.name_ar ILIKE '%' || ${query} || '%'
          OR g.name_fr ILIKE '%' || ${query} || '%'
        )
        AND (${category} = '' OR l.category_slug = ${category})
        AND (${governorate} = '' OR l.governorate_slug = ${governorate})
        AND (${type} = '' OR l.kind = ${type})
      ORDER BY l.created_at DESC
      LIMIT ${limit}
    `;
    return response(200, { ok: true, listings });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.includes("not configured")) {
      return response(503, { error: "marketplace_backend_not_configured" });
    }
    return response(503, { error: "marketplace_search_unavailable" });
  }
}

import { getAuth } from "../../../../../lib/auth/server";
import { getDatabase } from "../../../../../lib/db/server";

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
 * Moves only the authenticated owner's validated private draft into the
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
    const [, rows] = await sql.transaction((txn) => [
      txn`SELECT set_config('app.current_user_id', ${userId}, true)`,
      txn`
        UPDATE public.listings
        SET status = 'pending_review',
            updated_at = GREATEST(now(), updated_at + interval '1 microsecond')
        WHERE id = ${id}
          AND owner_id = ${userId}
          AND status = 'draft'
        RETURNING id, status, updated_at
      `
    ]);

    if (!rows.length) {
      return json(409, { error: "draft_not_found_or_not_submittable" });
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

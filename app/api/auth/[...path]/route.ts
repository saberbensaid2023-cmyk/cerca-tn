import { getAuth } from "../../../../lib/auth/server";

export const runtime = "nodejs";

type AuthMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

function handle(method: AuthMethod) {
  return async (request: Request): Promise<Response> => {
    let handler: ReturnType<ReturnType<typeof getAuth>["handler"]>;

    try {
      handler = getAuth().handler();
    } catch {
      return Response.json(
        { error: "auth_not_configured", message: "Authentication is not configured yet." },
        { status: 503, headers: { "Cache-Control": "no-store" } },
      );
    }

    return handler[method](request);
  };
}

export const GET = handle("GET");
export const POST = handle("POST");
export const PUT = handle("PUT");
export const PATCH = handle("PATCH");
export const DELETE = handle("DELETE");

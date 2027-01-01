import { getAuth } from "../../../../lib/auth/server";

export const runtime = "nodejs";

type AuthHandler = ReturnType<ReturnType<typeof getAuth>["handler"]>;
type AuthRequest = Parameters<AuthHandler["GET"]>[0];
type AuthContext = Parameters<AuthHandler["GET"]>[1];
type AuthMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

function handle(method: AuthMethod) {
  return async (request: AuthRequest, context: AuthContext): Promise<Response> => {
    let handler: AuthHandler;

    try {
      handler = getAuth().handler();
    } catch {
      return Response.json(
        { error: "auth_not_configured", message: "Authentication is not configured yet." },
        { status: 503, headers: { "Cache-Control": "no-store" } },
      );
    }

    return handler[method](request, context);
  };
}

export const GET = handle("GET");
export const POST = handle("POST");
export const PUT = handle("PUT");
export const PATCH = handle("PATCH");
export const DELETE = handle("DELETE");

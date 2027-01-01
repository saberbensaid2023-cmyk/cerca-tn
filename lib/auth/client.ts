"use client";

import { createAuthClient } from "@neon/auth/next";

/** Browser-side client for the same-origin /api/auth proxy. */
export const authClient = createAuthClient();

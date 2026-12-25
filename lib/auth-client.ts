
import { createAuthClient } from "better-auth/react";
import {
  inferAdditionalFields,
  jwtClient,
} from "better-auth/client/plugins";

import type { auth } from "./auth";

// Better Auth runs inside this Next.js app at /api/auth (same origin).
// Express at :5000 only verifies JWTs and has no /api/auth handlers.
// Using window.location.origin keeps session cookies on the frontend domain
// in both local development and Vercel production.
const sameOriginAuthURL =
  typeof window !== "undefined"
    ? `${window.location.origin}/api/auth`
    : process.env.BETTER_AUTH_URL
      ? `${process.env.BETTER_AUTH_URL.replace(/\/+$/, "")}/api/auth`
      : undefined;

export const authClient = createAuthClient({
  ...(sameOriginAuthURL ? { baseURL: sameOriginAuthURL } : {}),

  fetchOptions: {
    credentials: "include",
  },

  plugins: [
    inferAdditionalFields<typeof auth>(),
    jwtClient(),
  ],
});

export const { signIn, signOut, signUp, useSession } = authClient;


import { betterAuth } from "better-auth/minimal";
import { jwt } from "better-auth/plugins";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";

import { client, getMongoDb } from "./mongodb";

export type UserRole = "user" | "seller" | "admin";

export type SellerStatus =
  | "none"
  | "pending"
  | "approved"
  | "rejected"
  | "suspended";

const PASSWORD_RULE = /^(?=.*[a-z])(?=.*[A-Z]).{6,}$/;
const BLOCKED_MESSAGE =
  "Your account has been blocked. Please contact support.";

async function findBannedUserByEmail(email: string): Promise<boolean> {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return false;
  const banned = await getMongoDb()
    .collection("user")
    .findOne({ email: normalized, isBanned: true }, { projection: { _id: 1 } });
  return Boolean(banned);
}

async function isBannedUserId(userId: unknown): Promise<boolean> {
  if (typeof userId !== "string" || !userId) return false;
  const banned = await getMongoDb()
    .collection("user")
    .findOne({ id: userId, isBanned: true }, { projection: { _id: 1 } });
  return Boolean(banned);
}

function normalizeRole(value: unknown): "user" | "seller" {
  return value === "seller" ? "seller" : "user";
}

function assertPasswordStrength(password: unknown) {
  if (
    typeof password !== "string" ||
    !PASSWORD_RULE.test(password)
  ) {
    throw new APIError("BAD_REQUEST", {
      message:
        "Password must be at least 6 characters and include at least one uppercase and one lowercase letter.",
    });
  }
}

const PRODUCTION_FRONTEND_ORIGIN =
  "https://community-marketplace-client.vercel.app";
const BACKEND_ORIGIN = "https://community-marketplace-roan.vercel.app";
const IS_VERCEL = Boolean(process.env.VERCEL || process.env.VERCEL_ENV);

function toOrigin(value: string | undefined): string | undefined {
  if (!value) return undefined;
  try {
    return new URL(value).origin;
  } catch {
    return undefined;
  }
}

function vercelOrigin(value: string | undefined): string | undefined {
  if (!value) return undefined;
  return toOrigin(/^https?:\/\//i.test(value) ? value : `https://${value}`);
}

// Better Auth (including its JWKS and JWT issuer) lives on the Next.js frontend
// origin. Express at /api/v1 only verifies those JWTs; it has no /api/auth.
// Guard against BETTER_AUTH_URL accidentally pointing at the Express origin,
// which would issue tokens with the wrong issuer and break JWKS verification.
const configuredAuthOrigin = toOrigin(process.env.BETTER_AUTH_URL);
const authBaseURL =
  configuredAuthOrigin && configuredAuthOrigin !== BACKEND_ORIGIN
    ? configuredAuthOrigin
    : toOrigin(process.env.NEXT_PUBLIC_SITE_URL) ||
      (IS_VERCEL ? PRODUCTION_FRONTEND_ORIGIN : "http://localhost:3000");

const authAudience =
  process.env.JWT_AUDIENCE ||
  process.env.API_JWT_AUDIENCE ||
  "bechedaw-api";

// Exact origins only (no wildcards): the browser sends its own origin on
// POST /api/auth/sign-up/email and /sign-in/email, and Better Auth rejects any
// Origin not on this list with INVALID_ORIGIN ("Invalid origin").
const trustedOrigins = Array.from(
  new Set(
    [
      authBaseURL,
      PRODUCTION_FRONTEND_ORIGIN,
      toOrigin(process.env.NEXT_PUBLIC_SITE_URL),
      vercelOrigin(process.env.VERCEL_URL),
      "http://localhost:3000",
      "http://127.0.0.1:3000",
    ].filter((value): value is string => Boolean(value)),
  ),
);

export const auth = betterAuth({
  appName: "Bechedaw",

  baseURL: authBaseURL,

  secret: process.env.BETTER_AUTH_SECRET,

  trustedOrigins,

  database: mongodbAdapter(getMongoDb(), { client }),

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    maxPasswordLength: 128,
    autoSignIn: true,
  },

  socialProviders: {
    ...(process.env.GOOGLE_CLIENT_ID &&
    process.env.GOOGLE_CLIENT_SECRET
      ? {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          },
        }
      : {}),
  },

  user: {
    // Gates Google OAuth (and any other OAuth/SSO sign-in) against banned users.
    // The fresh provider email is checked against MongoDB before a session is issued.
    validateUserInfo: async ({ user, source }) => {
      if (
        source.action === "sign-in" &&
        typeof user.email === "string" &&
        (await findBannedUserByEmail(user.email))
      ) {
        return {
          error: "ACCOUNT_BLOCKED",
          errorDescription: BLOCKED_MESSAGE,
        };
      }
    },
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "user",
        input: true,
        returned: true,
      },

      sellerStatus: {
        type: "string",
        required: false,
        defaultValue: "none",
        input: false,
        returned: true,
      },

      phone: {
        type: "string",
        required: false,
        input: true,
        returned: true,
      },

      address: {
        type: "string",
        required: false,
        input: true,
        returned: true,
      },
    },
  },

  databaseHooks: {
    session: {
      create: {
        // Universal gate: blocks new session creation for banned accounts across
        // every authentication method (email/password, Google OAuth, etc.).
        before: async (session) => {
          return !(await isBannedUserId(session.userId));
        },
      },
    },
    user: {
      create: {
        before: async (user) => {
          const requestedRole = normalizeRole(
            (user as { role?: unknown }).role,
          );

          const sellerStatus: SellerStatus =
            requestedRole === "seller" ? "pending" : "none";

          return {
            data: {
              ...user,
              role: requestedRole,
              sellerStatus,
            },
          };
        },
      },
    },
  },

  hooks: {
    before: createAuthMiddleware(async (ctx) => {
            // Block banned users from email/password login.
      if (ctx.path === "/sign-in/email") {
        const email =
          typeof ctx.body?.email === "string"
            ? ctx.body.email.trim().toLowerCase()
            : "";

        if (email) {
          const bannedUser = await getMongoDb()
            .collection("user")
            .findOne(
              { email, isBanned: true },
              { projection: { _id: 1 } },
            );

          if (bannedUser) {
            throw new APIError("FORBIDDEN", {
              message: BLOCKED_MESSAGE,
            });
          }
        }
      }
      if (ctx.path === "/sign-up/email") {
        assertPasswordStrength(ctx.body?.password);

        const role = normalizeRole(ctx.body?.role);

        return {
          context: {
            ...ctx,
            body: {
              ...ctx.body,
              role,
            },
          },
        };
      }

      if (
        ctx.path === "/reset-password" ||
        ctx.path === "/change-password"
      ) {
        if (ctx.body?.newPassword) {
          assertPasswordStrength(ctx.body.newPassword);
        }
      }
    }),
    after: createAuthMiddleware(async (ctx) => {
      // Existing sessions and JWTs of a banned account must not keep working.
      // Always read the latest isBanned flag from MongoDB, not JWT claims.
      if (
        ctx.path !== "/get-session" &&
        ctx.path !== "/token"
      ) {
        return;
      }
      const returned = ctx.context.returned as
        | { user?: { id?: unknown } }
        | null
        | undefined;
      const userId = ctx.context.session?.user?.id ?? returned?.user?.id;
      if (userId && (await isBannedUserId(userId))) {
        throw new APIError("FORBIDDEN", {
          message: BLOCKED_MESSAGE,
        });
      }
    }),
  },

 plugins: [
  jwt({
    jwt: {
      issuer: authBaseURL,
      audience: authAudience,

      definePayload: ({ user }) => ({
        email: user.email,
        name: user.name,
        role: user.role,
        sellerStatus: user.sellerStatus,
      }),
    },
  }),

  nextCookies(),
],
});

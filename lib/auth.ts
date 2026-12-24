import { betterAuth } from "better-auth/minimal";
import { jwt } from "better-auth/plugins";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";

import { getMongoDb } from "./mongodb";

export type UserRole = "user" | "seller" | "admin";
export type SellerStatus = "none" | "pending" | "approved" | "rejected" | "suspended";

const PASSWORD_RULE = /^(?=.*[a-z])(?=.*[A-Z]).{6,}$/;

function normalizeRole(value: unknown): "user" | "seller" {
  return value === "seller" ? "seller" : "user";
}

function assertPasswordStrength(password: unknown) {
  if (typeof password !== "string" || !PASSWORD_RULE.test(password)) {
    throw new APIError("BAD_REQUEST", {
      message:
        "Password must be at least 6 characters and include at least one uppercase and one lowercase letter.",
    });
  }
}

const authBaseURL =
  process.env.BETTER_AUTH_URL ?? process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const auth = betterAuth({
  appName: "Bechedaw",
  baseURL: authBaseURL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: mongodbAdapter(getMongoDb()),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    maxPasswordLength: 128,
    autoSignIn: true,
  },
  socialProviders: {
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          },
        }
      : {}),
  },
  user: {
    additionalFields: {
      role: {
        type: ["user", "seller", "admin"],
        required: false,
        defaultValue: "user",
        input: true,
        returned: true,
      },
      sellerStatus: {
        type: ["none", "pending", "approved", "rejected", "suspended"],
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
    user: {
      create: {
        before: async (user) => {
          const requestedRole = normalizeRole((user as { role?: unknown }).role);
          const sellerStatus: SellerStatus = requestedRole === "seller" ? "pending" : "none";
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

      if (ctx.path === "/reset-password" || ctx.path === "/change-password") {
        if (ctx.body?.newPassword) {
          assertPasswordStrength(ctx.body.newPassword);
        }
      }
    }),
  },
  plugins: [
    nextCookies(),
    jwt({
      jwt: {
        issuer: authBaseURL,
        audience: process.env.JWT_AUDIENCE ?? process.env.API_JWT_AUDIENCE ?? "bechedaw-api",
        definePayload: ({ user }) => ({
          email: user.email,
          name: user.name,
          role: user.role,
          sellerStatus: user.sellerStatus,
        }),
      },
    }),
  ],
});

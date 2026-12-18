import { NextResponse } from "next/server";
import { headers } from "next/headers";
import jwt from "jsonwebtoken";

import { auth } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return NextResponse.json({ error: { message: "Unauthorized" } }, { status: 401 });
  }

  const secret = process.env.JWT_SECRET ?? process.env.BETTER_AUTH_SECRET;
  if (!secret) {
    return NextResponse.json(
      { error: { message: "JWT_SECRET is not configured on the server." } },
      { status: 500 },
    );
  }

  const user = session.user as typeof session.user & {
    role?: string;
    sellerStatus?: string;
  };

  const token = jwt.sign(
    {
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role ?? "user",
      sellerStatus: user.sellerStatus ?? "none",
    },
    secret,
    {
      algorithm: "HS256",
      expiresIn: "15m",
      audience: process.env.API_JWT_AUDIENCE ?? "bechedaw-api",
      issuer: process.env.API_JWT_ISSUER ?? process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
    },
  );

  return NextResponse.json({ token, expiresIn: 900 });
}

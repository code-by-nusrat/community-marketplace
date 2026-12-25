"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { type FormEvent, Suspense, useState } from "react";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { FaGoogle } from "react-icons/fa6";
import { toast } from "react-toastify";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthShell } from "@/components/auth/auth-shell";
import { signIn } from "@/lib/auth-client";

// Where users land after logging in
const AFTER_LOGIN = "/";

type SignInFailure = {
  status?: number | string;
  code?: string;
  message?: string;
};

function sanitizeDiagnostic(value: unknown, maxLength = 240): string | undefined {
  if (typeof value !== "string" || !value) return undefined;
  return value
    .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, "[email]")
    .replace(/https?:\/\/\S+/gi, "[url]")
    .replace(/\b[A-Za-z0-9_-]{32,}\b/g, "[token]")
    .slice(0, maxLength);
}

function logSignInFailure(context: string, failure: SignInFailure) {
  // Logs only status, Better Auth error code, and a sanitized message.
  // Never logs the password, cookies, tokens, or secrets.
  console.error(`[auth] ${context}`, {
    status: failure.status,
    code: failure.code,
    message: sanitizeDiagnostic(failure.message),
  });
}

function safeSignInMessage(failure: SignInFailure): string {
  const code = failure.code ?? "";
  const message = failure.message ?? "";
  const lower = message.toLowerCase();

  if (failure.status === 429 || code.includes("RATE_LIMIT")) {
    return "Too many sign-in attempts. Please try again later.";
  }
  if (
    code === "INVALID_CREDENTIALS" ||
    code === "INVALID_EMAIL_OR_PASSWORD" ||
    lower.includes("invalid") ||
    failure.status === 401
  ) {
    return "Invalid email or password.";
  }
  if (code === "EMAIL_NOT_VERIFIED" || lower.includes("verify")) {
    return "Please verify your email address before signing in.";
  }
  if (lower.includes("banned") || lower.includes("suspended")) {
    return "This account is unavailable. Please contact support.";
  }
  if (
    failure.status === "UNKNOWN_ERROR" ||
    failure.status === undefined ||
    lower.includes("fetch") ||
    lower.includes("network")
  ) {
    return "Unable to reach the authentication server. Please check your connection and try again.";
  }
  const status = Number(failure.status);
  const safeMessage = sanitizeDiagnostic(message);
  if (
    status >= 400 &&
    status < 500 &&
    safeMessage &&
    safeMessage === message &&
    !/[{}<>]/.test(safeMessage)
  ) {
    return safeMessage;
  }
  return "Unable to sign in. Please try again.";
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const oauthError = searchParams.get("error");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(
    oauthError ? "Google sign-in failed. Please try again or use email and password." : null,
  );
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !password) {
      setError("Email and password are required.");
      return;
    }

    setLoading(true);
    try {
      const { error: signInError } = await signIn.email({
        email: trimmedEmail,
        password,
        callbackURL: AFTER_LOGIN,
      });

      if (signInError) {
        logSignInFailure("sign-in failed", {
          status: signInError.status,
          code: signInError.code,
          message: signInError.message,
        });
        setError(safeSignInMessage(signInError));
        return;
      }

      toast.success("Logged in successfully. Welcome back!");
      router.push(AFTER_LOGIN);
      router.refresh();
    } catch (err) {
      logSignInFailure("sign-in exception", {
        message: err instanceof Error ? err.message : String(err),
      });
      setError("Unable to reach the authentication server. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSignIn() {
    setError(null);
    setGoogleLoading(true);
    try {
      const { error: googleError } = await signIn.social({
        provider: "google",
        callbackURL: AFTER_LOGIN,
        errorCallbackURL: "/login?error=google",
      });
      if (googleError) {
        setError(googleError.message ?? "Google sign-in failed. Please try again.");
        setGoogleLoading(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google sign-in failed. Please try again.");
      setGoogleLoading(false);
    }
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to manage your deals."
      headline="Good deals"
      highlight="are waiting."
    >
      <form className="space-y-5" onSubmit={handleSubmit}>
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" className="h-12 rounded-xl focus-visible:border-[#48CAE4] focus-visible:ring-[#48CAE4]/40" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Your password"
              className="h-12 rounded-xl pr-12 focus-visible:border-[#48CAE4] focus-visible:ring-[#48CAE4]/40"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="absolute top-1/2 right-3 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-[#48CAE4]/15 hover:text-[#0E7C99] focus-visible:ring-2 focus-visible:ring-[#48CAE4] focus-visible:outline-none"
            >
              {showPassword ? <EyeOff className="size-5" aria-hidden /> : <Eye className="size-5" aria-hidden />}
            </button>
          </div>
        </div>

        {error && (
          <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <Button type="submit" disabled={loading} className="h-12 w-full rounded-xl bg-[#48CAE4] font-semibold text-[#03161D] hover:bg-[#90E0EF] disabled:opacity-60">
          {loading ? "Logging in..." : "Log in"} {!loading && <ArrowRight className="size-4" />}
        </Button>

        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="h-px flex-1 bg-border" /> or <span className="h-px flex-1 bg-border" />
        </div>

        <Button type="button" variant="outline" onClick={handleGoogleSignIn} disabled={googleLoading} className="h-12 w-full rounded-xl bg-linear-to-r from-[#0096C7] via-[#48CAE4] to-[#90E0EF] font-semibold text-[#03161D] shadow-lg shadow-[#48CAE4]/30 transition hover:brightness-110 disabled:opacity-60">
          <FaGoogle className="size-4" /> {googleLoading ? "Connecting..." : "Continue with Google"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        New here?{" "}
        <Link href="/register" className="font-semibold text-[#0E7C99] hover:underline">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
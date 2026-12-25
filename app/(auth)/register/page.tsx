"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type ChangeEvent, type FormEvent, useState } from "react";
import { Eye, EyeOff, ShoppingBag, Store } from "lucide-react";

import { AuthShell } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signUp } from "@/lib/auth-client";
import { toast } from "@/lib/toast";

const roles = [
  { value: "user" as const, label: "I want to Buy", note: "Active immediately", icon: ShoppingBag },
  { value: "seller" as const, label: "I want to Sell", note: "Needs admin approval", icon: Store },
];

const inputClass =
  "h-12 rounded-xl focus-visible:border-[#48CAE4] focus-visible:ring-[#48CAE4]/40";
const invalidClass = "border-red-400 focus-visible:border-red-500 focus-visible:ring-red-300/50";

const EMAIL_RULE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type SignUpFailure = {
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

function logSignUpFailure(context: string, failure: SignUpFailure) {
  // Logs only status, Better Auth error code, and a sanitized message.
  console.error(`[auth] ${context}`, {
    status: failure.status,
    code: failure.code,
    message: sanitizeDiagnostic(failure.message),
  });
}

function safeSignUpMessage(failure: SignUpFailure): string {
  const code = failure.code ?? "";
  const message = failure.message ?? "";
  const safeMessage = sanitizeDiagnostic(message);

  if (code === "INVALID_ORIGIN" || code === "MISSING_OR_NULL_ORIGIN") {
    return "This sign-up request came from an unrecognized origin. Please reload the page and try again.";
  }
  if (code === "USER_ALREADY_EXISTS" || /already exists/i.test(message)) {
    return "An account with this email already exists. Please sign in instead.";
  }
  const status = Number(failure.status);
  if (
    status >= 400 &&
    status < 500 &&
    safeMessage &&
    safeMessage === message &&
    !/[{}<>]/.test(safeMessage)
  ) {
    return safeMessage;
  }
  return "Unable to create your account. Please try again.";
}

type RoleChoice = "user" | "seller";
type Field = "name" | "email" | "password" | "image";
type FieldErrors = Partial<Record<Field, string>>;

function validateName(value: string) {
  const v = value.trim();
  if (!v) return "Full name is required.";
  if (v.length < 2) return "Name must be at least 2 characters.";
  return undefined;
}

function validateEmail(value: string) {
  const v = value.trim();
  if (!v) return "Email is required.";
  if (!EMAIL_RULE.test(v)) return "Enter a valid email address, like you@example.com.";
  return undefined;
}

function validatePassword(value: string) {
  if (!value) return "Password is required.";
  if (value.length < 6) return "Password must be at least 6 characters.";
  if (!/[a-z]/.test(value)) return "Add at least one lowercase letter.";
  if (!/[A-Z]/.test(value)) return "Add at least one uppercase letter.";
  return undefined;
}

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_RAW_BYTES = 15 * 1024 * 1024; // refuse absurdly large files
const AVATAR_SIZE = 256;

// Center-crops to a square, shrinks to 256x256, and returns a small WebP data URL.
function readImageAsAvatar(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const side = Math.min(img.width, img.height);
      const sx = (img.width - side) / 2;
      const sy = (img.height - side) / 2;
      const canvas = document.createElement("canvas");
      canvas.width = AVATAR_SIZE;
      canvas.height = AVATAR_SIZE;
      const ctx = canvas.getContext("2d");
      if (!ctx) return reject(new Error("Could not process the selected image."));
      ctx.drawImage(img, sx, sy, side, side, 0, 0, AVATAR_SIZE, AVATAR_SIZE);
      resolve(canvas.toDataURL("image/webp", 0.85));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not read the selected image."));
    };
    img.src = url;
  });
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="text-sm text-red-600">
      {message}
    </p>
  );
}

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [imageDataUrl, setImageDataUrl] = useState("");
  const [role, setRole] = useState<RoleChoice>("user");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  function setFieldError(field: Field, message?: string) {
    setFieldErrors((prev) => ({ ...prev, [field]: message }));
  }

  async function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      setImageDataUrl("");
      setFieldError("image", undefined);
      return;
    }
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setImageDataUrl("");
      setFieldError("image", "Use a JPG, PNG or WebP image.");
      event.target.value = "";
      return;
    }
    if (file.size > MAX_RAW_BYTES) {
      setImageDataUrl("");
      setFieldError("image", "Image is too large. Choose one under 15 MB.");
      event.target.value = "";
      return;
    }
    try {
      setImageDataUrl(await readImageAsAvatar(file));
      setFieldError("image", undefined);
    } catch (err) {
      setImageDataUrl("");
      setFieldError("image", err instanceof Error ? err.message : "Could not read the selected image.");
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const errors: FieldErrors = {
      name: validateName(name),
      email: validateEmail(email),
      password: validatePassword(password),
      image: fieldErrors.image, // only set when a chosen file is invalid (wrong type or too big)
    };
    setFieldErrors(errors);
    if (Object.values(errors).some(Boolean)) {
      setError("Please fix the highlighted fields and try again.");
      return;
    }

    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();

    // Users go home (account is active immediately). Sellers go to their
    // account page, where the "pending admin approval" status is shown.
    const destination = role === "seller" ? "/account" : "/";

    setLoading(true);
    try {
      const { error: signUpError } = await signUp.email({
        name: trimmedName,
        email: trimmedEmail,
        password,
        ...(imageDataUrl ? { image: imageDataUrl } : {}),
        role,
        callbackURL: destination,
      } as Parameters<typeof signUp.email>[0]);

      if (signUpError) {
        logSignUpFailure("sign-up failed", {
          status: signUpError.status,
          code: signUpError.code,
          message: signUpError.message,
        });
        setError(safeSignUpMessage(signUpError));
        return;
      }

      setDone(true);
      toast.success(
        role === "seller"
          ? "Account created. Your seller application is pending admin approval. You can sign in now, but seller tools stay locked until approval."
          : "Account created successfully. Welcome to Bechedaw!",
      );
      // Short pause so the success message can be read before redirecting
      setTimeout(() => {
        router.push(destination);
        router.refresh();
      }, 1200);
    } catch (err) {
      logSignUpFailure("sign-up exception", {
        message: err instanceof Error ? err.message : String(err),
      });
      setError("Unable to reach the authentication server. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="Join your community marketplace."
      headline="Buy it. Sell it."
      highlight="Becha dao!"
    >
      <form className="space-y-5" onSubmit={handleSubmit} noValidate>
        <fieldset>
          <legend className="mb-2 text-sm font-medium">Choose your role</legend>
          <div className="grid grid-cols-2 gap-3">
            {roles.map(({ value, label, note, icon: Icon }) => (
              <label
                key={value}
                className="cursor-pointer rounded-2xl rounded-tr-none border-2 p-4 transition-colors hover:border-[#90E0EF] has-checked:border-[#48CAE4] has-checked:bg-linear-to-br has-checked:from-[#CAF0F8] has-checked:to-white has-focus-visible:ring-2 has-focus-visible:ring-[#48CAE4]"
              >
                <input
                  type="radio"
                  name="role"
                  value={value}
                  checked={role === value}
                  onChange={() => setRole(value)}
                  className="sr-only"
                />
                <Icon className="size-6 text-[#0E7C99]" aria-hidden />
                <span className="mt-3 block text-sm font-bold">{label}</span>
                <span className="block text-xs text-muted-foreground">{note}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="space-y-2">
          <Label htmlFor="name">Full name</Label>
          <Input
            id="name"
            name="name"
            autoComplete="name"
            placeholder="Your name"
            className={`${inputClass} ${fieldErrors.name ? invalidClass : ""}`}
            value={name}
            aria-invalid={!!fieldErrors.name}
            aria-describedby={fieldErrors.name ? "name-error" : undefined}
            onChange={(e) => {
              setName(e.target.value);
              if (fieldErrors.name) setFieldError("name", validateName(e.target.value));
            }}
            onBlur={() => setFieldError("name", validateName(name))}
          />
          <FieldError id="name-error" message={fieldErrors.name} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            className={`${inputClass} ${fieldErrors.email ? invalidClass : ""}`}
            value={email}
            aria-invalid={!!fieldErrors.email}
            aria-describedby={fieldErrors.email ? "email-error" : undefined}
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldErrors.email) setFieldError("email", validateEmail(e.target.value));
            }}
            onBlur={() => setFieldError("email", validateEmail(email))}
          />
          <FieldError id="email-error" message={fieldErrors.email} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              aria-describedby={fieldErrors.password ? "password-error" : "password-hint"}
              aria-invalid={!!fieldErrors.password}
              placeholder="Create a password"
              className={`${inputClass} pr-12 ${fieldErrors.password ? invalidClass : ""}`}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (fieldErrors.password) setFieldError("password", validatePassword(e.target.value));
              }}
              onBlur={() => setFieldError("password", validatePassword(password))}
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
          {fieldErrors.password ? (
            <FieldError id="password-error" message={fieldErrors.password} />
          ) : (
            <p id="password-hint" className="text-xs text-muted-foreground">
              At least 6 characters, with one uppercase and one lowercase letter.
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="image">
            Profile image <span className="font-normal text-muted-foreground">(optional)</span>
          </Label>
          <Input
            id="image"
            name="image"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            aria-invalid={!!fieldErrors.image}
            aria-describedby={fieldErrors.image ? "image-error" : undefined}
            className={`h-12 cursor-pointer rounded-xl border-dashed border-[#48CAE4] py-2.5 file:mr-3 ${fieldErrors.image ? invalidClass : ""}`}
            onChange={handleImageChange}
          />
          <FieldError id="image-error" message={fieldErrors.image} />
        </div>

        {error && (
          <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}
        <Button type="submit" disabled={loading || done} className="h-12 w-full rounded-xl bg-linear-to-r from-[#0096C7] via-[#48CAE4] to-[#90E0EF] font-semibold text-[#03161D] shadow-lg shadow-[#48CAE4]/30 transition hover:brightness-110 disabled:opacity-60">
          {loading ? "Creating account..." : done ? "Redirecting..." : "Create account"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-[#0E7C99] hover:underline">
          Log in
        </Link>
      </p>
    </AuthShell>
  );
}
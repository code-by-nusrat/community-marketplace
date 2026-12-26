
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000/api/v1";

const AUTH_TOKEN_ENDPOINT = "/api/auth/token";
const JWT_SHAPE = /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/;

type TokenResult = { token: string | null; error?: string };

function isJwtShape(value: unknown): value is string {
  return typeof value === "string" && JWT_SHAPE.test(value);
}

async function requestAuthToken(): Promise<TokenResult> {
  try {
    const res = await fetch(AUTH_TOKEN_ENDPOINT, {
      credentials: "include",
      cache: "no-store",
    });

    if (res.status === 401) return { token: null };

    if (!res.ok) {
      console.error("[auth] token request failed", {
        status: res.status,
      });

      if (res.status === 403) {
        const body = (await res.json().catch(() => null)) as {
          message?: unknown;
          error?: { message?: unknown };
        } | null;
        const message = String(
          body?.message ?? body?.error?.message ?? "",
        ).toLowerCase();
        if (message.includes("blocked") || message.includes("banned")) {
          return {
            token: null,
            error: "Your account has been blocked. Please contact support.",
          };
        }
      }

      return {
        token: null,
        error: "Unable to retrieve an authentication token.",
      };
    }

    const data = (await res.json().catch(() => null)) as {
      token?: unknown;
    } | null;

    if (!isJwtShape(data?.token)) {
      console.error("[auth] token response invalid", {
        status: res.status,
        hasToken: typeof data?.token === "string",
      });

      return {
        token: null,
        error: "Authentication token response was invalid.",
      };
    }

    return { token: data.token };
  } catch (error) {
    console.error("[auth] token request exception", {
      name: error instanceof Error ? error.name : "Unknown",
      message: error instanceof Error ? error.message : String(error),
    });

    return {
      token: null,
      error: "Unable to reach the authentication server.",
    };
  }
}

export async function getAuthToken(): Promise<string | null> {
  return (await requestAuthToken()).token;
}

export async function getAuthTokenOrThrow(): Promise<string> {
  const { token, error } = await requestAuthToken();

  if (error) throw new Error(error);
  if (!token) throw new Error("Authentication required.");

  return token;
}

export async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const { token, error } = await requestAuthToken();

  if (error) throw new Error(error);

  const headers = new Headers(init.headers);

  if (!headers.has("Content-Type") && init.body) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers,
    cache: "no-store",
  });

  const data = (await res.json().catch(() => null)) as
    | T
    | { error?: { message?: string } }
    | null;

  if (!res.ok) {
    const message =
      data && typeof data === "object" && "error" in data
        ? (data.error?.message ?? "Request failed.")
        : "Request failed.";

    throw new Error(message);
  }

  return data as T;
}

export async function subscribeToStream(
  path: string,
  onEvent: (event: string, data: unknown) => void,
): Promise<() => void> {
  const token = await getAuthTokenOrThrow();
  const controller = new AbortController();

  const headers: Record<string, string> = {
    Accept: "text/event-stream",
  };

  headers.Authorization = `Bearer ${token}`;

  void (async () => {
    try {
      const res = await fetch(`${API_BASE_URL}${path}`, {
        headers,
        signal: controller.signal,
        cache: "no-store",
      });

      if (!res.ok || !res.body) return;

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (!controller.signal.aborted) {
        const { value, done } = await reader.read();

        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        const frames = buffer.split("\n\n");
        buffer = frames.pop() ?? "";

        for (const frame of frames) {
          let event = "message";
          const dataLines: string[] = [];

          for (const line of frame.split("\n")) {
            if (line.startsWith("event:")) {
              event = line.slice(6).trim();
            } else if (line.startsWith("data:")) {
              dataLines.push(line.slice(5).trim());
            }
          }

          if (dataLines.length === 0) continue;

          try {
            onEvent(event, JSON.parse(dataLines.join("\n")));
          } catch {
            // Ignore malformed event data.
          }
        }
      }
    } catch {
      // Ignore aborted or offline connections.
    }
  })();

  return () => controller.abort();
}

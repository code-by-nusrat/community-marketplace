export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000/api/v1";

export async function getAuthToken(): Promise<string | null> {
  try {
    const res = await fetch("/api/auth/token", { credentials: "include", cache: "no-store" });
    if (!res.ok) return null;
    const data = (await res.json()) as { token?: string };
    return data.token ?? null;
  } catch {
    return null;
  }
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = await getAuthToken();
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

  const data = (await res.json().catch(() => null)) as T | { error?: { message?: string } } | null;

  if (!res.ok) {
    const message =
      data && typeof data === "object" && "error" in data
        ? (data.error?.message ?? "Request failed.")
        : "Request failed.";
    throw new Error(message);
  }

  return data as T;
}

/**
 * Authenticated Server-Sent Events subscription (EventSource cannot send Bearer headers).
 * Returns a cleanup function that aborts the stream.
 */
export async function subscribeToStream(
  path: string,
  onEvent: (event: string, data: unknown) => void,
): Promise<() => void> {
  const token = await getAuthToken();
  const controller = new AbortController();
  const headers: Record<string, string> = { Accept: "text/event-stream" };
  if (token) headers.Authorization = `Bearer ${token}`;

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
            if (line.startsWith("event:")) event = line.slice(6).trim();
            else if (line.startsWith("data:")) dataLines.push(line.slice(5).trim());
          }
          if (dataLines.length === 0) continue;
          try {
            onEvent(event, JSON.parse(dataLines.join("\n")));
          } catch {
            /* ignore malformed frames */
          }
        }
      }
    } catch {
      /* aborted or offline */
    }
  })();

  return () => controller.abort();
}

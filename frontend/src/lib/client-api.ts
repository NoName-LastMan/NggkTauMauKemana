export interface ClientApiEnvelope<T = unknown> {
  success?: boolean;
  message?: string;
  data?: T;
  error?: string | { code?: string; message?: string };
}

export function extractApiError(payload: unknown, fallback: string): string {
  if (!payload || typeof payload !== "object") return fallback;
  const p = payload as ClientApiEnvelope;
  if (typeof p.error === "string" && p.error.trim()) return p.error;
  if (p.error && typeof p.error === "object" && typeof p.error.message === "string" && p.error.message.trim()) {
    return p.error.message;
  }
  if (typeof p.message === "string" && p.message.trim()) return p.message;
  return fallback;
}

export async function clientApiFetch<T = unknown>(
  url: string,
  init: RequestInit = {},
  fallbackError = "Permintaan gagal diproses."
): Promise<{ data: T; message?: string }> {
  const headers: Record<string, string> = {
    ...(init.body ? { "Content-Type": "application/json" } : {}),
    ...(init.headers as Record<string, string> | undefined),
  };

  const res = await fetch(url, { ...init, headers });
  let json: ClientApiEnvelope<T> | null = null;
  try {
    json = (await res.json()) as ClientApiEnvelope<T>;
  } catch {
    json = null;
  }

  if (!res.ok || json?.success === false) {
    throw new Error(extractApiError(json, fallbackError));
  }

  return {
    data: (json && "data" in json ? json.data : (json as unknown)) as T,
    message: json?.message,
  };
}


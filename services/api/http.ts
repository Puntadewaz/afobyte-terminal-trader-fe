interface ApiEnvelope<T> {
  success: boolean;
  data?: T;
  meta?: Record<string, unknown>;
  error?: { code: string; message: string; details?: unknown[] };
}

export class ApiError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(code: string, message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
  }
}

function withBaseUrl(path: string): string {
  const base = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
  if (!base) return path;
  return `${base.replace(/\/$/, "")}${path}`;
}

export async function http<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(withBaseUrl(path), {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...((init?.headers as Record<string, string> | undefined) ?? {}),
      },
      cache: "no-store",
    });
  } catch {
    throw new ApiError("NETWORK_ERROR", "Backend is unreachable", 0);
  }

  let json: ApiEnvelope<T> | null = null;
  try {
    json = (await response.json()) as ApiEnvelope<T>;
  } catch {
    json = null;
  }

  if (!response.ok || !json?.success) {
    const code = json?.error?.code ?? (response.status >= 500 ? "UPSTREAM_ERROR" : "REQUEST_FAILED");
    const message = json?.error?.message ?? `Request failed with status ${response.status}`;
    throw new ApiError(code, message, response.status);
  }

  return json.data as T;
}

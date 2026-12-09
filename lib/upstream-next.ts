import type { NextRequest } from "next/server";
import { fail } from "@/lib/api-envelope";

function getUpstreamBase(): string | null {
  return (
    process.env.UPSTREAM_NEXT_API_BASE_URL?.trim() ||
    process.env.BACKEND_API_BASE_URL?.trim() ||
    null
  );
}

function getInternalSecret(): string | null {
  return process.env.INTERNAL_SECRET?.trim() || null;
}

export function requireUpstreamBase(): { base: string } | { error: Response } {
  const base = getUpstreamBase();
  if (!base) {
    return {
      error: fail(
        500,
        "CONFIG_ERROR",
        "UPSTREAM_NEXT_API_BASE_URL (or BACKEND_API_BASE_URL) is not configured",
      ),
    };
  }

  return { base: base.replace(/\/$/, "") };
}

interface ForwardOptions {
  /** Attach the server-side internal secret header (never sent to the browser). */
  internal?: boolean;
}

/**
 * Forwards the incoming request (method, query string, JSON body) to the Python
 * backend at `upstreamPath` and passes the backend envelope through unchanged.
 */
export async function forward(
  request: NextRequest,
  upstreamPath: string,
  options: ForwardOptions = {},
): Promise<Response> {
  const upstream = requireUpstreamBase();
  if ("error" in upstream) return upstream.error;

  const headers: Record<string, string> = { "content-type": "application/json" };
  if (options.internal) {
    const secret = getInternalSecret();
    if (!secret) {
      return fail(500, "CONFIG_ERROR", "INTERNAL_SECRET is not configured");
    }
    headers["x-internal-secret"] = secret;
  }

  const hasBody = request.method !== "GET" && request.method !== "HEAD" && request.method !== "DELETE";
  const body = hasBody ? await request.text() : undefined;

  let response: Response;
  try {
    response = await fetch(`${upstream.base}${upstreamPath}${request.nextUrl.search}`, {
      method: request.method,
      headers,
      body,
      cache: "no-store",
    });
  } catch {
    return fail(502, "UPSTREAM_ERROR", "Backend is unreachable. Make sure the Python server is running.");
  }

  return new Response(await response.text(), {
    status: response.status,
    headers: { "content-type": "application/json" },
  });
}

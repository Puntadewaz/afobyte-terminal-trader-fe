import type { NextRequest } from "next/server";
import { forward } from "@/lib/upstream-next";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  const { id } = await params;
  return forward(request, `/api/v1/alerts/${encodeURIComponent(id)}`);
}

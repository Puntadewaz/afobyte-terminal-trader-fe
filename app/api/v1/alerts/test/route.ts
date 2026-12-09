import type { NextRequest } from "next/server";
import { forward } from "@/lib/upstream-next";

const PATH = "/api/v1/alerts/test";

export const POST = (request: NextRequest) => forward(request, PATH, { internal: true });

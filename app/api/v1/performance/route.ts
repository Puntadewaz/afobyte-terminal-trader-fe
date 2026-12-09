import type { NextRequest } from "next/server";
import { forward } from "@/lib/upstream-next";

const PATH = "/api/v1/performance";

export const GET = (request: NextRequest) => forward(request, PATH);

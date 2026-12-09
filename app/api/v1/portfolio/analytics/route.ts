import type { NextRequest } from "next/server";
import { forward } from "@/lib/upstream-next";

const PATH = "/api/v1/portfolio/analytics";

export const GET = (request: NextRequest) => forward(request, PATH);

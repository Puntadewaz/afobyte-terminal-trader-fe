import type { NextRequest } from "next/server";
import { forward } from "@/lib/upstream-next";

const PATH = "/api/v1/capital-planning/simulate";

export const POST = (request: NextRequest) => forward(request, PATH);

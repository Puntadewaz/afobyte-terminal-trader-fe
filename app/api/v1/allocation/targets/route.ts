import type { NextRequest } from "next/server";
import { forward } from "@/lib/upstream-next";

const PATH = "/api/v1/allocation/targets";

export const GET = (request: NextRequest) => forward(request, PATH);
export const PUT = (request: NextRequest) => forward(request, PATH);

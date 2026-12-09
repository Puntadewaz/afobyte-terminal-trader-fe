import type { NextRequest } from "next/server";
import { forward } from "@/lib/upstream-next";

const PATH = "/api/v1/bookkeeping/entries";

export const GET = (request: NextRequest) => forward(request, PATH);
export const POST = (request: NextRequest) => forward(request, PATH);

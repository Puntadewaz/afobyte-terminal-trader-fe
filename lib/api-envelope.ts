import { NextResponse } from "next/server";

export function fail(
  status: number,
  code: string,
  message: string,
  details: unknown[] = [],
) {
  return NextResponse.json(
    {
      success: false,
      error: {
        code,
        message,
        details,
      },
    },
    { status },
  );
}

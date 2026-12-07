import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { FINALE, SHOOTING_STAR, STARS } from "@/lib/stars";
import type { StarsPayload } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

function codesMatch(input: string, expected: string): boolean {
  const a = Buffer.from(input);
  const b = Buffer.from(expected);
  if (a.length !== b.length) {
    // keep timing roughly constant
    timingSafeEqual(b, b);
    return false;
  }
  return timingSafeEqual(a, b);
}

export async function POST(req: Request) {
  const expected = process.env.ACCESS_CODE?.trim();
  let code = "";
  try {
    const body = (await req.json()) as { code?: unknown };
    if (typeof body.code === "string") code = body.code.trim();
  } catch {
    // invalid body → treated as a wrong code
  }

  if (!expected || !code || !codesMatch(code, expected)) {
    await new Promise((r) => setTimeout(r, 400));
    return NextResponse.json({ error: "unauthorized" }, { status: 401, headers: NO_STORE });
  }

  const payload: StarsPayload = { stars: STARS, finale: FINALE, shootingStar: SHOOTING_STAR };
  return NextResponse.json(payload, { headers: NO_STORE });
}

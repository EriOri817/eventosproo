import { NextResponse } from "next/server";
import { clearSession } from "@/lib/auth";
import { checkOrigin, jsonError } from "@/lib/security";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!checkOrigin(request)) return jsonError("Origen no permitido.", 403);
  await clearSession();
  return NextResponse.json({ ok: true });
}

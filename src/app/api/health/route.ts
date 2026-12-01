import { NextResponse } from "next/server";
import { isDemoMode, hasOdoo, hasStripe } from "@/lib/env";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "eventospro",
    mode: isDemoMode() ? "demo" : "odoo",
    odoo: hasOdoo(),
    stripe: hasStripe(),
    timestamp: new Date().toISOString(),
  });
}

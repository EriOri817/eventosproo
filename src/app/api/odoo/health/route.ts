import { NextResponse } from "next/server";
import { getOdooHealth } from "@/lib/odoo/client";
import { getOdooConfig } from "@/lib/env";
import { getSession } from "@/lib/auth";
import {
  checkRateLimit,
  getClientIp,
  requireIntegrationAuth,
} from "@/lib/security";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const session = await getSession();
  if (session?.role !== "admin" && !requireIntegrationAuth(request)) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  const ip = getClientIp(request);
  const limited = checkRateLimit(`odoo-health:${ip}`, 30, 60_000);
  if (!limited.ok) {
    return NextResponse.json({ error: "Rate limit" }, { status: 429 });
  }

  if (!getOdooConfig()) {
    return NextResponse.json({
      ok: false,
      configured: false,
      mode: "demo",
      message: "Odoo no está configurado. EventosPro está en modo demo.",
    });
  }

  const health = await getOdooHealth();
  return NextResponse.json({ ...health, configured: true }, {
    status: health.ok ? 200 : 503,
  });
}

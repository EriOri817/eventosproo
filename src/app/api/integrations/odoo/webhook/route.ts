import { NextResponse } from "next/server";
import { getIntegrationConfig } from "@/lib/env";
import { jsonError, verifyHmac } from "@/lib/security";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const config = getIntegrationConfig();
  if (!config.odooWebhookSecret) {
    return jsonError("Webhook de Odoo no configurado.", 500);
  }

  const payload = await request.text();
  const signature =
    request.headers.get("x-eventospro-signature") ??
    request.headers.get("x-odoo-signature");

  if (!verifyHmac(payload, signature, config.odooWebhookSecret)) {
    return jsonError("Firma HMAC inválida.", 401);
  }

  let event: { type?: string; ref?: string; data?: unknown };
  try {
    event = JSON.parse(payload);
  } catch {
    return jsonError("JSON inválido.", 400);
  }

  console.info("[Odoo webhook]", event.type ?? "unknown", event.ref ?? "");

  return NextResponse.json({
    received: true,
    type: event.type ?? "unknown",
    ref: event.ref ?? null,
    processedAt: new Date().toISOString(),
  });
}

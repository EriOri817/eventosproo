import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getIntegrationConfig } from "@/lib/env";
import { jsonError, verifyHmac } from "@/lib/security";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type OdooWebhookEvent = {
  type?: string;
  ref?: string;
  model?: string;
  id?: number;
  data?: unknown;
};

// Rutas de EventosPro que dependen de cada tipo de evento de Odoo.
const REVALIDATION_MAP: Record<string, string[]> = {
  "order.created": ["/", "/admin", "/admin/pedidos", "/cuenta/pedidos"],
  "order.updated": ["/", "/admin", "/admin/pedidos", "/cuenta/pedidos"],
  "order.cancelled": ["/", "/admin", "/admin/pedidos", "/cuenta/pedidos"],
  "payment.updated": [
    "/admin",
    "/admin/facturas",
    "/cuenta/facturas",
    "/cuenta/pedidos",
  ],
  "invoice.updated": ["/admin", "/admin/facturas", "/cuenta/facturas"],
  "lead.created": ["/admin", "/admin/crm"],
  "lead.updated": ["/admin", "/admin/crm"],
  "inventory.updated": [
    "/",
    "/admin",
    "/admin/inventario",
    "/productos",
    "/paquetes",
    "/servicios",
    "/personal",
  ],
  "product.updated": [
    "/",
    "/admin",
    "/admin/catalogo",
    "/productos",
    "/paquetes",
    "/servicios",
    "/personal",
  ],
  "catalog.updated": [
    "/",
    "/admin",
    "/admin/catalogo",
    "/productos",
    "/paquetes",
    "/servicios",
    "/personal",
  ],
  "customer.updated": ["/admin", "/admin/clientes"],
};

export async function GET() {
  const config = getIntegrationConfig();
  return NextResponse.json({
    ok: true,
    configured: Boolean(config.odooWebhookSecret),
    verification: "x-eventospro-signature: sha256=<HMAC-SHA256>",
    events: [...Object.keys(REVALIDATION_MAP), "ping"],
  });
}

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

  let event: OdooWebhookEvent;
  try {
    event = JSON.parse(payload);
  } catch {
    return jsonError("JSON inválido.", 400);
  }

  const type = event.type ?? "unknown";
  const ref = event.ref ?? null;

  if (type === "unknown") {
    return jsonError("Falta el campo type en el evento.", 422);
  }

  console.info("[Odoo webhook]", type, ref ?? "", event.model ?? "", event.id ?? "");

  if (type === "ping") {
    return NextResponse.json({
      received: true,
      type,
      ref,
      processedAt: new Date().toISOString(),
    });
  }

  const paths = REVALIDATION_MAP[type];
  if (!paths) {
    return NextResponse.json({
      received: true,
      type,
      ref,
      ignored: true,
      processedAt: new Date().toISOString(),
    });
  }

  // El catálogo vive en una ruta dinámica; se revalida también su segmento.
  if (
    type === "product.updated" ||
    type === "catalog.updated" ||
    type === "inventory.updated"
  ) {
    revalidatePath("/catalogo/[slug]", "page");
  }

  for (const path of paths) {
    revalidatePath(path);
  }

  return NextResponse.json({
    received: true,
    type,
    ref,
    revalidated: paths,
    processedAt: new Date().toISOString(),
  });
}

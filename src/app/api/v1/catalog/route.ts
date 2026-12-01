import { NextResponse } from "next/server";
import { getCatalogItems } from "@/lib/odoo/repository";
import {
  checkRateLimit,
  corsHeaders,
  getClientIp,
  requireIntegrationAuth,
} from "@/lib/security";

export const runtime = "nodejs";

export async function OPTIONS(request: Request) {
  return new NextResponse(null, { status: 204, headers: corsHeaders(request) });
}

export async function GET(request: Request) {
  const headers = corsHeaders(request);
  if (!requireIntegrationAuth(request)) {
    return NextResponse.json(
      { error: "API key inválida o ausente." },
      { status: 401, headers },
    );
  }
  const limited = checkRateLimit(`v1-catalog:${getClientIp(request)}`, 60, 60_000);
  if (!limited.ok) {
    return NextResponse.json(
      { error: "Rate limit" },
      { status: 429, headers },
    );
  }

  const url = new URL(request.url);
  const kind = url.searchParams.get("kind");
  const eventType = url.searchParams.get("eventType");
  let items = await getCatalogItems();
  if (kind) items = items.filter((item) => item.kind === kind);
  if (eventType) {
    items = items.filter((item) => item.eventTypes.includes(eventType));
  }

  return NextResponse.json(
    {
      data: items,
      meta: { count: items.length, currency: "MXN" },
    },
    { headers },
  );
}

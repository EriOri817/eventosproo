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
  const limited = checkRateLimit(
    `v1-availability:${getClientIp(request)}`,
    60,
    60_000,
  );
  if (!limited.ok) {
    return NextResponse.json({ error: "Rate limit" }, { status: 429, headers });
  }

  const url = new URL(request.url);
  const sku = url.searchParams.get("sku");
  const date = url.searchParams.get("date");
  if (!sku) {
    return NextResponse.json(
      { error: "El parámetro sku es obligatorio." },
      { status: 422, headers },
    );
  }

  const items = await getCatalogItems();
  const item = items.find((candidate) => candidate.sku === sku);
  if (!item) {
    return NextResponse.json(
      { error: "SKU no encontrado." },
      { status: 404, headers },
    );
  }

  return NextResponse.json(
    {
      data: {
        sku: item.sku,
        name: item.name,
        date: date || null,
        stock: item.stock ?? null,
        available: (item.stock ?? 0) > 0,
        note:
          "La disponibilidad es informativa. Un asesor confirma la reserva para la fecha solicitada.",
      },
    },
    { headers },
  );
}

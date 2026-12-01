import { NextResponse } from "next/server";
import { createLead, getOrderByRef } from "@/lib/odoo/repository";
import { leadSchema, zodMessage } from "@/lib/validation";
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

export async function POST(request: Request) {
  const headers = corsHeaders(request);
  if (!requireIntegrationAuth(request)) {
    return NextResponse.json(
      { error: "API key inválida o ausente." },
      { status: 401, headers },
    );
  }
  const limited = checkRateLimit(`v1-leads:${getClientIp(request)}`, 30, 60_000);
  if (!limited.ok) {
    return NextResponse.json({ error: "Rate limit" }, { status: 429, headers });
  }

  try {
    const body = await request.json();
    const parsed = leadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: zodMessage(parsed.error) },
        { status: 422, headers },
      );
    }
    const lead = await createLead({
      ...parsed.data,
      source: parsed.data.source || "Integración",
    });
    return NextResponse.json({ data: lead }, { status: 201, headers });
  } catch (error) {
    console.error("[v1/leads]", error);
    return NextResponse.json(
      { error: "No se pudo crear el lead." },
      { status: 500, headers },
    );
  }
}

export async function GET(request: Request) {
  const headers = corsHeaders(request);
  if (!requireIntegrationAuth(request)) {
    return NextResponse.json(
      { error: "API key inválida o ausente." },
      { status: 401, headers },
    );
  }
  const url = new URL(request.url);
  const ref = url.searchParams.get("order");
  if (!ref) {
    return NextResponse.json(
      { error: "Usa /api/v1/orders/:ref para consultar pedidos." },
      { status: 400, headers },
    );
  }
  const order = await getOrderByRef(ref);
  if (!order) {
    return NextResponse.json(
      { error: "Pedido no encontrado." },
      { status: 404, headers },
    );
  }
  return NextResponse.json({ data: order }, { headers });
}

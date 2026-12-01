import { NextResponse } from "next/server";
import { getOrderByRef } from "@/lib/odoo/repository";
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

export async function GET(
  request: Request,
  { params }: { params: Promise<{ ref: string }> },
) {
  const headers = corsHeaders(request);
  if (!requireIntegrationAuth(request)) {
    return NextResponse.json(
      { error: "API key inválida o ausente." },
      { status: 401, headers },
    );
  }
  const limited = checkRateLimit(`v1-order:${getClientIp(request)}`, 60, 60_000);
  if (!limited.ok) {
    return NextResponse.json({ error: "Rate limit" }, { status: 429, headers });
  }

  const { ref } = await params;
  const order = await getOrderByRef(decodeURIComponent(ref));
  if (!order) {
    return NextResponse.json(
      { error: "Pedido no encontrado." },
      { status: 404, headers },
    );
  }
  return NextResponse.json({ data: order }, { headers });
}

import { NextResponse } from "next/server";
import { createLead } from "@/lib/odoo/repository";
import { leadSchema, zodMessage } from "@/lib/validation";
import {
  checkOrigin,
  checkRateLimit,
  getClientIp,
  jsonError,
} from "@/lib/security";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!checkOrigin(request)) return jsonError("Origen no permitido.", 403);
  const ip = getClientIp(request);
  const limited = checkRateLimit(`leads:${ip}`, 12, 60_000);
  if (!limited.ok) return jsonError("Demasiadas solicitudes. Intenta más tarde.", 429);

  try {
    const body = await request.json();
    const parsed = leadSchema.safeParse(body);
    if (!parsed.success) return jsonError(zodMessage(parsed.error), 422);
    const lead = await createLead({
      ...parsed.data,
      source: parsed.data.source || "Sitio web",
    });
    return NextResponse.json({ ok: true, id: lead.id }, { status: 201 });
  } catch (error) {
    console.error("[leads]", error);
    return jsonError(
      "No pudimos registrar tu solicitud. Intenta de nuevo o escríbenos por WhatsApp.",
      500,
    );
  }
}

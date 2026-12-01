import { NextResponse } from "next/server";
import { createSession, getSession } from "@/lib/auth";
import { hasOdoo } from "@/lib/env";
import { updateOdooPartner } from "@/lib/odoo/client";
import { updateDemoUser } from "@/lib/demo-store";
import { profileSchema, zodMessage } from "@/lib/validation";
import { checkOrigin, jsonError } from "@/lib/security";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!checkOrigin(request)) return jsonError("Origen no permitido.", 403);
  const session = await getSession();
  if (!session) return jsonError("Sesión requerida.", 401);

  try {
    const body = await request.json();
    const parsed = profileSchema.safeParse(body);
    if (!parsed.success) return jsonError(zodMessage(parsed.error), 422);

    if (hasOdoo() && session.partnerId) {
      await updateOdooPartner(session.partnerId, {
        name: parsed.data.name,
        phone: parsed.data.phone,
        street: parsed.data.address || false,
        city: parsed.data.city || false,
        state_id: false,
        zip: parsed.data.zip || false,
        vat: parsed.data.rfc || false,
      });
    } else {
      updateDemoUser(session.email, {
        name: parsed.data.name,
        phone: parsed.data.phone,
      });
    }

    await createSession({ ...session, name: parsed.data.name });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[profile]", error);
    return jsonError(
      error instanceof Error ? error.message : "No se pudo guardar el perfil.",
      500,
    );
  }
}

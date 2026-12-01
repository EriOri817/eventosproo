import { NextResponse } from "next/server";
import { getDemoOrderByRef, updateDemoOrder } from "@/lib/demo-store";
import { isDemoMode } from "@/lib/env";
import { checkOrigin, jsonError } from "@/lib/security";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!checkOrigin(request)) return jsonError("Origen no permitido.", 403);
  if (!isDemoMode()) {
    return jsonError("El pago demo solo está disponible en modo demostración.", 403);
  }
  try {
    const body = (await request.json()) as { ref?: string };
    if (!body.ref) return jsonError("Falta la referencia del pedido.");
    const order = getDemoOrderByRef(body.ref);
    if (!order) return jsonError("Pedido no encontrado.", 404);
    const updated = updateDemoOrder(body.ref, {
      paymentStatus: "paid",
      amountPaid: order.total,
      status: "confirmed",
    });
    return NextResponse.json({ ok: true, order: updated });
  } catch (error) {
    console.error("[demo-pay]", error);
    return jsonError("No se pudo simular el pago.", 500);
  }
}

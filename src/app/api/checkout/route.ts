import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getSiteUrl, isDemoMode } from "@/lib/env";
import { getCatalogItems, createOrder } from "@/lib/odoo/repository";
import { createStripeCheckoutSession } from "@/lib/stripe";
import { checkoutSchema, zodMessage } from "@/lib/validation";
import {
  checkOrigin,
  checkRateLimit,
  getClientIp,
  jsonError,
} from "@/lib/security";
import { generateOrderRef, lineTotal } from "@/lib/utils";
import type { CartItem } from "@/types";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  if (!checkOrigin(request)) return jsonError("Origen no permitido.", 403);
  const ip = getClientIp(request);
  const limited = checkRateLimit(`checkout:${ip}`, 15, 60_000);
  if (!limited.ok) return jsonError("Demasiados intentos. Espera un momento.", 429);

  try {
    const body = await request.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) return jsonError(zodMessage(parsed.error), 422);

    const stripeConfigured = Boolean(process.env.STRIPE_SECRET_KEY);
    if (!stripeConfigured && !isDemoMode()) {
      return jsonError(
        "Stripe no está configurado. Agrega STRIPE_SECRET_KEY o contacta a un asesor para pagar por transferencia.",
        503,
      );
    }

    const catalog = await getCatalogItems();
    const serverItems: CartItem[] = [];
    for (const requested of parsed.data.items) {
      const product = catalog.find((item) => item.sku === requested.sku);
      if (!product) {
        return jsonError(`El producto ${requested.sku} ya no está disponible.`);
      }
      const quantity =
        product.unit === "persona" ? parsed.data.event.guests : requested.quantity;
      serverItems.push({
        sku: product.sku,
        name: product.name,
        kind: product.kind,
        unitPrice: product.price,
        unit: product.unit,
        quantity: Math.max(1, quantity),
        hours:
          product.kind === "staff"
            ? Math.max(1, Math.min(24, requested.hours ?? 4))
            : undefined,
        image: product.image,
        slug: product.slug,
      });
    }

    const subtotal = serverItems.reduce((sum, item) => sum + lineTotal(item), 0);
    if (subtotal <= 0) return jsonError("El carrito no tiene un total válido.");

    const session = await getSession();
    const idempotencyKey = parsed.data.clientOrderId
      ?.replace(/[^a-zA-Z0-9]/g, "")
      .slice(0, 24)
      .toUpperCase();
    const ref = idempotencyKey ? `EP-${idempotencyKey}` : generateOrderRef();
    const order = await createOrder({
      ref,
      customer: parsed.data.customer,
      event: parsed.data.event,
      items: serverItems,
      paymentOption: parsed.data.paymentOption,
      partnerId:
        session && session.role === "customer" ? session.partnerId : undefined,
      notes: parsed.data.notes,
    });

    const siteUrl = getSiteUrl();
    if (!stripeConfigured) {
      return NextResponse.json({
        ok: true,
        ref: order.ref,
        demo: true,
        url: `${siteUrl}/checkout/exito?ref=${encodeURIComponent(order.ref)}&demo=1`,
      });
    }

    try {
      const checkout = await createStripeCheckoutSession({
        order,
        successUrl: `${siteUrl}/checkout/exito?session_id={CHECKOUT_SESSION_ID}&ref=${encodeURIComponent(order.ref)}`,
        cancelUrl: `${siteUrl}/checkout/cancelado?ref=${encodeURIComponent(order.ref)}`,
      });
      return NextResponse.json({
        ok: true,
        ref: order.ref,
        url: checkout.url,
        demo: false,
      });
    } catch (stripeError) {
      console.error("[Stripe] No se pudo crear Checkout:", stripeError);
      return jsonError(
        "El pedido se creó, pero no pudimos abrir el pago. Contáctanos con tu referencia " +
          order.ref,
        502,
      );
    }
  } catch (error) {
    console.error("[checkout]", error);
    return jsonError(
      error instanceof Error
        ? error.message
        : "No pudimos procesar el pedido. Intenta de nuevo.",
      500,
    );
  }
}

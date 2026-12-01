import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { getStripeConfig } from "@/lib/env";
import { markOrderPaid } from "@/lib/odoo/repository";
import { jsonError } from "@/lib/security";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  const config = getStripeConfig();
  const stripe = getStripe();
  if (!config?.webhookSecret || !stripe) {
    return jsonError("Webhook de Stripe no configurado.", 500);
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) return jsonError("Falta la firma de Stripe.", 400);

  const payload = await request.text();

  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(
      payload,
      signature,
      config.webhookSecret,
    );
  } catch (error) {
    console.error("[Stripe webhook] Firma inválida:", error);
    return jsonError("Firma inválida.", 400);
  }

  try {
    if (
      event.type === "checkout.session.completed" ||
      event.type === "checkout.session.async_payment_succeeded"
    ) {
      const session = event.data.object as Stripe.Checkout.Session;
      if (session.payment_status === "unpaid") {
        return NextResponse.json({ received: true, pending: true });
      }
      const orderRef = session.metadata?.orderRef;
      if (!orderRef) {
        console.warn("[Stripe webhook] Sesión sin orderRef", session.id);
        return NextResponse.json({ received: true, ignored: true });
      }
      const paymentOption = session.metadata?.paymentOption;
      await markOrderPaid(orderRef, {
        stripeSessionId: session.id,
        amountPaid: (session.amount_total ?? 0) / 100,
        paymentStatus: paymentOption === "full" ? "paid" : "deposit_paid",
        eventId: event.id,
      });
    }

    if (event.type === "checkout.session.async_payment_failed") {
      const session = event.data.object as Stripe.Checkout.Session;
      const orderRef = session.metadata?.orderRef;
      if (orderRef) {
        await markOrderPaid(orderRef, {
          stripeSessionId: session.id,
          amountPaid: 0,
          paymentStatus: "failed",
          eventId: event.id,
        });
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("[Stripe webhook] Error al procesar:", error);
    return jsonError("No se pudo procesar el evento.", 500);
  }
}

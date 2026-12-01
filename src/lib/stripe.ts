import "server-only";

import Stripe from "stripe";
import { getStripeConfig } from "@/lib/env";
import type { Order } from "@/types";

let stripeClient: Stripe | null = null;

export function getStripe() {
  const config = getStripeConfig();
  if (!config) return null;
  if (!stripeClient) {
    stripeClient = new Stripe(config.secretKey, {
      appInfo: {
        name: "EventosPro",
        version: "1.0.0",
      },
      maxNetworkRetries: 2,
      timeout: 20_000,
    });
  }
  return stripeClient;
}

export function isStripeConfigured() {
  return Boolean(getStripeConfig());
}

export async function createStripeCheckoutSession(input: {
  order: Order;
  successUrl: string;
  cancelUrl: string;
}) {
  const stripe = getStripe();
  const config = getStripeConfig();
  if (!stripe || !config) {
    throw new Error("Stripe no está configurado.");
  }

  const amount =
    input.order.paymentOption === "full"
      ? input.order.total
      : input.order.deposit;
  const label =
    input.order.paymentOption === "full"
      ? `Pago total · ${input.order.ref}`
      : `Anticipo 50% · ${input.order.ref}`;
  const eventDate = input.order.event.date || "fecha por definir";

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    locale: "es",
    currency: config.currency,
    customer_email: input.order.customer.email,
    client_reference_id: input.order.ref,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: config.currency,
          unit_amount: Math.round(amount * 100),
          product_data: {
            name: label,
            description: `Evento ${input.order.event.type} · ${eventDate} · ${input.order.event.guests} invitados`,
          },
        },
      },
    ],
    metadata: {
      orderRef: input.order.ref,
      paymentOption: input.order.paymentOption,
      odooOrderId: input.order.odooId ? String(input.order.odooId) : "",
      source: "eventospro",
    },
    success_url: input.successUrl,
    cancel_url: input.cancelUrl,
    expires_at: Math.floor(Date.now() / 1000) + 30 * 60,
    integration_identifier: `eventospro_${Math.random()
      .toString(36)
      .slice(2, 10)}`,
  });

  if (!session.url) {
    throw new Error("Stripe no devolvió una URL de Checkout.");
  }

  return { session, url: session.url };
}

export async function getStripeSession(sessionId: string) {
  const stripe = getStripe();
  if (!stripe) throw new Error("Stripe no está configurado.");
  return stripe.checkout.sessions.retrieve(sessionId);
}

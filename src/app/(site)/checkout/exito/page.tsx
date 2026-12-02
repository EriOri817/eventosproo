import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  Check,
  Clock3,
  Mail,
  PartyPopper,
  ReceiptText,
  RotateCcw,
} from "lucide-react";
import { getStripeSession } from "@/lib/stripe";
import { getOrderByRef } from "@/lib/odoo/repository";
import { isDemoMode, hasStripe } from "@/lib/env";
import { formatCurrency, formatDate } from "@/lib/utils";
import { DemoPayButton } from "@/components/checkout/demo-pay-button";
import { ClearCartOnSuccess } from "@/components/checkout/clear-cart";

export const metadata: Metadata = {
  title: "Pedido confirmado",
};

export const dynamic = "force-dynamic";

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const sessionId = typeof params.session_id === "string" ? params.session_id : "";
  let ref = typeof params.ref === "string" ? params.ref : "";
  let stripePaid = false;
  let stripeSessionId = sessionId;
  let stripeError = false;

  if (sessionId && hasStripe()) {
    try {
      const session = await getStripeSession(sessionId);
      stripePaid = session.payment_status === "paid";
      ref = session.metadata?.orderRef || session.client_reference_id || ref;
      stripeSessionId = session.id;
    } catch (error) {
      stripeError = true;
      console.error("[checkout success] No se pudo leer Stripe:", error);
    }
  }

  const order = ref ? await getOrderByRef(ref).catch(() => null) : null;
  const paid =
    stripePaid ||
    order?.paymentStatus === "paid" ||
    order?.paymentStatus === "deposit_paid";
  const demo = isDemoMode();
  const pendingDemo = demo && order && !paid && !stripeError;
  const retryUrl = `/checkout/exito?session_id=${encodeURIComponent(
    sessionId,
  )}&ref=${encodeURIComponent(ref)}`;

  return (
    <section className="section-space">
      {paid ? <ClearCartOnSuccess /> : null}
      <div className="page-shell">
        <div className="mx-auto max-w-3xl">
          <div className="relative overflow-hidden rounded-[2.5rem] border border-ink/10 bg-white p-6 text-center shadow-xl sm:p-10">
            <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-lemon/30 blur-2xl" />
            <span
              className={`mx-auto grid h-20 w-20 place-items-center rounded-full ${
                stripeError && !paid
                  ? "bg-amber-100 text-amber-700"
                  : "bg-aqua/10 text-aqua"
              }`}
            >
              {stripeError && !paid ? (
                <AlertTriangle className="h-10 w-10" />
              ) : (
                <PartyPopper className="h-10 w-10" />
              )}
            </span>
            <p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-magenta">
              {paid
                ? "Pago recibido"
                : stripeError
                  ? "Verificación pendiente"
                  : "Pedido creado"}
            </p>
            <h1 className="mt-2 font-display text-4xl leading-[1.0] font-semibold tracking-[-0.05em] sm:text-5xl">
              {paid
                ? "¡Tu evento ya tiene fecha!"
                : stripeError
                  ? "No pudimos verificar el pago."
                  : "Estamos confirmando tu pago."}
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-muted">
              {paid
                ? "Recibimos tu pago y tu pedido quedó registrado. Te enviaremos los siguientes pasos por correo y un asesor te contactará para afinar detalles."
                : stripeError
                  ? "Stripe no reconoce esta sesión con las claves actuales. Si el cargo sí se realizó, contáctanos con tu referencia. En desarrollo, reclama el sandbox de Stripe o usa tus propias claves."
                  : "Si acabas de pagar, el webhook de Stripe puede tardar unos segundos en confirmar. Actualiza la página o revisa tu cuenta."}
            </p>

            {stripeError && !paid ? (
              <div className="mx-auto mt-5 max-w-lg rounded-2xl border border-amber-200 bg-amber-50 p-4 text-left">
                <p className="text-xs font-bold text-amber-900">
                  No se pudo consultar la sesión de Stripe
                </p>
                <p className="mt-1 break-all text-[11px] leading-5 text-amber-800">
                  Referencia del pedido: {ref || "no disponible"}
                  <br />
                  Sesión de pago: {stripeSessionId || "no disponible"}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Link href={retryUrl} className="btn-secondary btn-small">
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reintentar verificación
                  </Link>
                  <Link href="/contacto" className="btn-primary btn-small">
                    Contactar a un asesor
                  </Link>
                </div>
              </div>
            ) : null}

            {order ? (
              <div className="mx-auto mt-8 max-w-lg rounded-2xl border border-ink/10 bg-cream p-5 text-left">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
                      Referencia
                    </p>
                    <p className="font-display text-2xl font-semibold">{order.ref}</p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] ${
                      paid
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-lemon/40 text-ink"
                    }`}
                  >
                    {paid ? "Pagado" : "Pendiente"}
                  </span>
                </div>
                <div className="mt-4 grid gap-2 text-xs text-muted sm:grid-cols-2">
                  <p>
                    <span className="font-bold text-ink">Evento:</span>{" "}
                    {order.event.type}
                  </p>
                  <p>
                    <span className="font-bold text-ink">Fecha:</span>{" "}
                    {formatDate(order.event.date)}
                  </p>
                  <p>
                    <span className="font-bold text-ink">Invitados:</span>{" "}
                    {order.event.guests}
                  </p>
                  <p>
                    <span className="font-bold text-ink">Total:</span>{" "}
                    {formatCurrency(order.total)}
                  </p>
                  <p>
                    <span className="font-bold text-ink">Pagado:</span>{" "}
                    {formatCurrency(order.amountPaid)}
                  </p>
                  <p>
                    <span className="font-bold text-ink">Saldo:</span>{" "}
                    {formatCurrency(Math.max(0, order.total - order.amountPaid))}
                  </p>
                </div>
              </div>
            ) : null}

            {pendingDemo ? (
              <div className="mx-auto mt-5 max-w-lg rounded-2xl border border-lemon/50 bg-lemon/20 p-4 text-left">
                <p className="text-xs font-bold text-ink">Modo demostración</p>
                <p className="mt-1 text-[11px] leading-5 text-ink/60">
                  No hay Stripe configurado. Puedes simular el pago para ver el
                  flujo completo.
                </p>
                <div className="mt-3">
                  <DemoPayButton orderRef={order.ref} />
                </div>
              </div>
            ) : null}

            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/cuenta" className="btn-primary">
                <ReceiptText className="h-4 w-4" />
                Ver mi cuenta
              </Link>
              <Link href="/contacto" className="btn-secondary">
                <Mail className="h-4 w-4" />
                Contactar asesor
              </Link>
            </div>

            <div className="mt-8 grid gap-3 border-t border-ink/10 pt-6 text-left sm:grid-cols-3">
              {[
                {
                  icon: <Check className="h-4 w-4" />,
                  title: "Pedido registrado",
                  text: "Tu orden quedó en Odoo y en tu cuenta.",
                },
                {
                  icon: <Clock3 className="h-4 w-4" />,
                  title: "Confirmación",
                  text: "Un asesor te contactará en menos de 24 h.",
                },
                {
                  icon: <ReceiptText className="h-4 w-4" />,
                  title: "Factura",
                  text: "Disponible en tu cuenta si capturaste RFC.",
                },
              ].map((step) => (
                <div key={step.title} className="rounded-2xl bg-cream p-3">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-white text-coral">
                    {step.icon}
                  </span>
                  <p className="mt-2 text-xs font-bold">{step.title}</p>
                  <p className="mt-1 text-[10px] leading-4 text-muted">{step.text}</p>
                </div>
              ))}
            </div>
          </div>

          {!paid && stripeSessionId ? (
            <p className="mt-4 text-center text-xs text-muted">
              Referencia de pago: {stripeSessionId}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Check,
  Clock3,
  MapPin,
  MessageCircle,
  ReceiptText,
  Users,
} from "lucide-react";
import { requireSession } from "@/lib/auth";
import { getOrderByRef, getOrdersByCustomer } from "@/lib/odoo/repository";
import {
  formatCurrency,
  formatDate,
  formatDateTime,
} from "@/lib/utils";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/account/order-badges";

export const metadata: Metadata = {
  title: "Detalle del pedido",
};

export const dynamic = "force-dynamic";

export default async function AccountOrderDetailPage({
  params,
}: {
  params: Promise<{ ref: string }>;
}) {
  const { ref } = await params;
  const session = await requireSession(`/cuenta/pedidos/${ref}`);
  const customerOrders = await getOrdersByCustomer(
    session.email,
    session.partnerId,
  ).catch(() => []);
  let order = customerOrders.find((candidate) => candidate.ref === ref) ?? null;
  if (!order && session.role === "admin") {
    order = await getOrderByRef(ref).catch(() => null);
  }
  if (!order) notFound();

  return (
    <div>
      <Link
        href="/cuenta/pedidos"
        className="inline-flex items-center gap-1 text-xs font-bold text-muted hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Volver a mis pedidos
      </Link>

      <div className="mt-4 rounded-[2rem] border border-ink/10 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-magenta">
              Pedido {order.ref}
            </p>
            <h1 className="mt-1 font-display text-4xl font-semibold tracking-[-0.04em]">
              {order.event.type} · {order.event.guests} invitados
            </h1>
            <div className="mt-3 flex flex-wrap gap-2">
              <OrderStatusBadge order={order} />
              <PaymentStatusBadge status={order.paymentStatus} />
              {order.invoiceStatus ? (
                <span className="rounded-full bg-ink/5 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-ink/60">
                  Factura: {order.invoiceStatus}
                </span>
              ) : null}
            </div>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
              Total
            </p>
            <p className="font-display text-3xl font-semibold">
              {formatCurrency(order.total)}
            </p>
            <p className="mt-1 text-[11px] text-muted">
              Pagado {formatCurrency(order.amountPaid)} · Saldo{" "}
              {formatCurrency(Math.max(0, order.total - order.amountPaid))}
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-3 border-t border-ink/10 pt-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: <CalendarDays className="h-4 w-4" />,
              label: "Fecha",
              value: formatDate(order.event.date),
            },
            {
              icon: <Clock3 className="h-4 w-4" />,
              label: "Horario",
              value: `${order.event.startTime} – ${order.event.endTime}`,
            },
            {
              icon: <Users className="h-4 w-4" />,
              label: "Invitados",
              value: `${order.event.guests}`,
            },
            {
              icon: <MapPin className="h-4 w-4" />,
              label: "Sede",
              value: order.event.venue || "Por definir",
            },
          ].map((detail) => (
            <div key={detail.label} className="rounded-2xl bg-cream p-3">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-white text-coral">
                {detail.icon}
              </span>
              <p className="mt-2 text-[9px] font-bold uppercase tracking-[0.12em] text-muted">
                {detail.label}
              </p>
              <p className="mt-0.5 text-xs font-semibold">{detail.value}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="card p-5 sm:p-6">
          <h2 className="font-display text-2xl font-semibold">Partidas</h2>
          <div className="mt-4 divide-y divide-ink/10">
            {order.items.length ? (
              order.items.map((item) => (
                <div
                  key={`${item.sku}-${item.name}`}
                  className="flex items-center justify-between gap-3 py-3 text-sm"
                >
                  <div>
                    <p className="font-semibold">{item.name}</p>
                    <p className="text-[11px] text-muted">
                      {item.quantity} × {formatCurrency(item.unitPrice)}
                      {item.hours ? ` · ${item.hours} h` : ""}
                    </p>
                  </div>
                  <p className="font-bold">{formatCurrency(item.total)}</p>
                </div>
              ))
            ) : (
              <p className="py-4 text-sm text-muted">
                Las partidas se sincronizan desde Odoo. Consulta el pedido en el
                ERP para el detalle completo.
              </p>
            )}
          </div>
          <div className="mt-3 space-y-1.5 border-t border-ink/10 pt-3 text-sm">
            <div className="flex justify-between text-muted">
              <span>Subtotal</span>
              <span>{formatCurrency(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-muted">
              <span>IVA 16%</span>
              <span>{formatCurrency(order.tax)}</span>
            </div>
            <div className="flex justify-between font-bold">
              <span>Total</span>
              <span>{formatCurrency(order.total)}</span>
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <div className="card p-5">
            <h2 className="font-display text-xl font-semibold">Pago</h2>
            <div className="mt-3 space-y-2 text-xs text-muted">
              <p className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 text-aqua" />
                Anticipo: {formatCurrency(order.deposit)}
              </p>
              <p className="flex items-center gap-2">
                <ReceiptText className="h-3.5 w-3.5 text-coral" />
                Factura gestionada en Odoo
              </p>
              <p className="flex items-center gap-2">
                <Clock3 className="h-3.5 w-3.5 text-tangerine" />
                Creado: {formatDateTime(order.createdAt)}
              </p>
            </div>
            {order.paymentStatus === "pending" ? (
              <Link href="/checkout" className="btn-primary mt-4 w-full">
                Completar pago
              </Link>
            ) : null}
          </div>

          <div className="card p-5">
            <h2 className="font-display text-xl font-semibold">¿Necesitas algo?</h2>
            <p className="mt-2 text-xs leading-5 text-muted">
              Tu asesor puede ajustar detalles, sede, horarios o servicios.
            </p>
            <Link href="/contacto" className="btn-secondary mt-4 w-full">
              <MessageCircle className="h-4 w-4" />
              Contactar asesor
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

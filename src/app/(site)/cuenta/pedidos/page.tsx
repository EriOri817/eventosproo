import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ReceiptText } from "lucide-react";
import { requireSession } from "@/lib/auth";
import { getOrdersByCustomer } from "@/lib/odoo/repository";
import { formatCurrency, formatDateShort } from "@/lib/utils";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/account/order-badges";

export const metadata: Metadata = {
  title: "Mis pedidos",
};

export const dynamic = "force-dynamic";

export default async function AccountOrdersPage() {
  const session = await requireSession("/cuenta/pedidos");
  const orders = await getOrdersByCustomer(
    session.email,
    session.partnerId,
  ).catch(() => []);

  return (
    <div>
      <p className="eyebrow">Pedidos</p>
      <h1 className="mt-2 font-display text-4xl font-semibold tracking-[-0.04em]">
        Tus eventos
      </h1>
      <p className="mt-2 text-sm text-muted">
        Consulta el estado, los pagos y los detalles de cada pedido.
      </p>

      {orders.length ? (
        <div className="mt-6 space-y-3">
          {orders.map((order) => (
            <Link
              key={order.ref}
              href={`/cuenta/pedidos/${order.ref}`}
              className="group block rounded-2xl border border-ink/10 bg-white p-4 transition hover:border-ink/25 hover:shadow-md sm:p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-magenta">
                    {order.ref}
                  </p>
                  <p className="mt-1 font-display text-xl font-semibold">
                    {order.event.type} · {order.event.guests} invitados
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    {formatDateShort(order.event.date)} ·{" "}
                    {order.event.venue || "Sede por definir"}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <OrderStatusBadge order={order} />
                  <PaymentStatusBadge status={order.paymentStatus} />
                </div>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-3">
                <p className="text-xs text-muted">
                  {order.items.length} partidas · Total{" "}
                  <strong className="text-ink">{formatCurrency(order.total)}</strong>{" "}
                  · Pagado{" "}
                  <strong className="text-ink">
                    {formatCurrency(order.amountPaid)}
                  </strong>
                </p>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-coral">
                  Ver detalle
                  <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="mt-8 card p-10 text-center">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-lemon/30 text-ink">
            <ReceiptText className="h-7 w-7" />
          </span>
          <h2 className="mt-4 font-display text-2xl font-semibold">
            Aún no tienes pedidos
          </h2>
          <p className="mt-2 text-sm text-muted">
            Cuando reserves un evento aparecerá aquí.
          </p>
          <Link href="/paquetes" className="btn-primary mt-5">
            Ver paquetes
          </Link>
        </div>
      )}
    </div>
  );
}

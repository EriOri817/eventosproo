import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CreditCard,
  ReceiptText,
  Sparkles,
} from "lucide-react";
import { requireSession } from "@/lib/auth";
import { getOrdersByCustomer } from "@/lib/odoo/repository";
import {
  formatCurrency,
  formatDateShort,
  getInitials,
  todayISO,
} from "@/lib/utils";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/account/order-badges";

export const metadata: Metadata = {
  title: "Mi cuenta",
};

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const session = await requireSession("/cuenta");
  const orders = await getOrdersByCustomer(
    session.email,
    session.partnerId,
  ).catch(() => []);
  const paidOrders = orders.filter((order) =>
    ["paid", "deposit_paid"].includes(order.paymentStatus),
  );
  const totalPaid = paidOrders.reduce((sum, order) => sum + order.amountPaid, 0);
  const upcoming = orders
    .filter(
      (order) =>
        order.event.date >= todayISO() &&
        !["cancelled", "completed"].includes(order.status),
    )
    .sort((a, b) => a.event.date.localeCompare(b.event.date));
  const latest = orders.slice(0, 3);

  return (
    <div>
      <div className="rounded-[2rem] bg-ink p-6 text-cream sm:p-8">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-lemon">
          Tu espacio
        </p>
        <h1 className="mt-2 font-display text-4xl leading-[1.0] font-semibold tracking-[-0.05em] sm:text-5xl">
          Hola, {session.name.split(" ")[0]}.
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-6 text-cream/60">
          Aquí puedes seguir tus eventos, pagos, cotizaciones y facturas.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/cotizador" className="btn bg-cream text-ink hover:bg-lemon">
            Cotizar otro evento
            <Sparkles className="h-4 w-4" />
          </Link>
          <Link
            href="/cuenta/pedidos"
            className="btn border border-cream/20 bg-cream/10 text-cream hover:bg-cream/20"
          >
            Ver mis pedidos
          </Link>
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {[
          {
            icon: <ReceiptText className="h-4 w-4" />,
            label: "Pedidos",
            value: orders.length,
          },
          {
            icon: <CreditCard className="h-4 w-4" />,
            label: "Total pagado",
            value: formatCurrency(totalPaid),
          },
          {
            icon: <CalendarDays className="h-4 w-4" />,
            label: "Próximo evento",
            value: upcoming[0] ? formatDateShort(upcoming[0].event.date) : "—",
          },
        ].map((stat) => (
          <div key={stat.label} className="card p-4">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-coral/10 text-coral">
              {stat.icon}
            </span>
            <p className="mt-3 font-display text-2xl font-semibold">
              {stat.value}
            </p>
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
              {stat.label}
            </p>
          </div>
        ))}
      </div>

      {upcoming[0] ? (
        <div className="mt-6 rounded-3xl border border-aqua/20 bg-aqua/5 p-5">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#00776e]">
            Tu próximo evento
          </p>
          <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-display text-2xl font-semibold">
                {upcoming[0].event.type} · {formatDateShort(upcoming[0].event.date)}
              </p>
              <p className="mt-1 text-xs text-muted">
                {upcoming[0].event.venue || "Sede por definir"} ·{" "}
                {upcoming[0].event.guests} invitados
              </p>
            </div>
            <Link
              href={`/cuenta/pedidos/${upcoming[0].ref}`}
              className="btn-secondary btn-small"
            >
              Ver detalle
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      ) : null}

      <div className="mt-6 card overflow-hidden">
        <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
          <div>
            <p className="eyebrow">Actividad</p>
            <h2 className="mt-1 font-display text-2xl font-semibold">
              Pedidos recientes
            </h2>
          </div>
          <Link href="/cuenta/pedidos" className="text-xs font-bold text-coral">
            Ver todos
          </Link>
        </div>
        {latest.length ? (
          <div className="divide-y divide-ink/10">
            {latest.map((order) => (
              <Link
                key={order.ref}
                href={`/cuenta/pedidos/${order.ref}`}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 transition hover:bg-cream/60"
              >
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-ink text-xs font-bold text-cream">
                    {getInitials(order.event.type)}
                  </span>
                  <div>
                    <p className="text-sm font-bold">{order.ref}</p>
                    <p className="text-[11px] text-muted">
                      {order.event.type} · {formatDateShort(order.event.date)}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <OrderStatusBadge order={order} />
                  <PaymentStatusBadge status={order.paymentStatus} />
                  <span className="ml-2 text-sm font-bold">
                    {formatCurrency(order.total)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center">
            <p className="text-sm text-muted">Todavía no tienes pedidos.</p>
            <Link href="/paquetes" className="btn-primary mt-4">
              Explorar paquetes
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  ExternalLink,
  MapPin,
  MessageSquare,
  ReceiptText,
  UserRound,
} from "lucide-react";
import { getOdooConfig } from "@/lib/env";
import { getOrderByRef } from "@/lib/odoo/repository";
import { formatCurrency, formatDate, formatDateTime } from "@/lib/utils";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/account/order-badges";
import { changeOrderStatus } from "@/app/admin/pedidos/actions";

export const metadata: Metadata = {
  title: "Detalle de pedido",
};

export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ ref: string }>;
}) {
  const { ref } = await params;
  const order = await getOrderByRef(decodeURIComponent(ref)).catch(() => null);
  if (!order) notFound();
  const odoo = getOdooConfig();

  return (
    <div>
      <Link
        href="/admin/pedidos"
        className="inline-flex items-center gap-1 text-xs font-bold text-muted hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Volver a pedidos
      </Link>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-magenta">
            Pedido
          </p>
          <h1 className="mt-1 font-display text-4xl font-semibold tracking-[-0.045em]">
            {order.ref}
          </h1>
          <div className="mt-2 flex flex-wrap gap-2">
            <OrderStatusBadge order={order} />
            <PaymentStatusBadge status={order.paymentStatus} />
            {order.odooName ? (
              <span className="rounded-full bg-ink/5 px-2.5 py-1 text-[10px] font-bold text-ink/60">
                Odoo: {order.odooName}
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
          <p className="text-[11px] text-muted">
            Pagado {formatCurrency(order.amountPaid)} · Saldo{" "}
            {formatCurrency(Math.max(0, order.total - order.amountPaid))}
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.25fr_0.75fr]">
        <div className="space-y-5">
          <div className="admin-card">
            <h2 className="font-display text-2xl font-semibold">Evento</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {[
                { icon: <CalendarDays className="h-4 w-4" />, label: "Fecha", value: formatDate(order.event.date) },
                { icon: <MapPin className="h-4 w-4" />, label: "Sede", value: order.event.venue || "Por definir" },
                { icon: <UserRound className="h-4 w-4" />, label: "Invitados", value: `${order.event.guests}` },
                { icon: <MessageSquare className="h-4 w-4" />, label: "Horario", value: `${order.event.startTime} – ${order.event.endTime}` },
              ].map((detail) => (
                <div key={detail.label} className="rounded-xl bg-[#faf7f3] p-3">
                  <span className="text-coral">{detail.icon}</span>
                  <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.12em] text-muted">
                    {detail.label}
                  </p>
                  <p className="text-xs font-semibold">{detail.value}</p>
                </div>
              ))}
            </div>
            {order.notes ? (
              <div className="mt-4 rounded-xl bg-lemon/20 p-3">
                <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-muted">
                  Notas
                </p>
                <p className="mt-1 whitespace-pre-line text-xs leading-5 text-ink/70">
                  {order.notes}
                </p>
              </div>
            ) : null}
          </div>

          <div className="admin-card overflow-hidden p-0">
            <div className="border-b border-ink/10 px-5 py-4">
              <h2 className="font-display text-2xl font-semibold">Partidas</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Concepto</th>
                    <th>SKU</th>
                    <th>Cantidad</th>
                    <th>Precio</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((item) => (
                    <tr key={`${item.sku}-${item.name}`}>
                      <td className="font-semibold">{item.name}</td>
                      <td className="text-[10px] text-muted">{item.sku}</td>
                      <td>
                        {item.quantity}
                        {item.hours ? ` × ${item.hours} h` : ""}
                      </td>
                      <td>{formatCurrency(item.unitPrice)}</td>
                      <td className="font-bold">{formatCurrency(item.total)}</td>
                    </tr>
                  ))}
                  {!order.items.length ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-xs text-muted">
                        Sin partidas en el sitio. Revisa el pedido en Odoo.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
            <div className="grid grid-cols-3 gap-3 border-t border-ink/10 p-5 text-center">
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-muted">Subtotal</p>
                <p className="text-sm font-bold">{formatCurrency(order.subtotal)}</p>
              </div>
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-muted">IVA</p>
                <p className="text-sm font-bold">{formatCurrency(order.tax)}</p>
              </div>
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-muted">Total</p>
                <p className="text-sm font-bold">{formatCurrency(order.total)}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <div className="admin-card">
            <h2 className="font-display text-2xl font-semibold">Cliente</h2>
            <div className="mt-3 space-y-1 text-sm">
              <p className="font-bold">{order.customer.name}</p>
              <p className="text-xs text-muted">{order.customer.email || "Sin correo"}</p>
              <p className="text-xs text-muted">{order.customer.phone || "Sin teléfono"}</p>
              {order.customer.company ? (
                <p className="text-xs text-muted">{order.customer.company}</p>
              ) : null}
              {order.customer.rfc ? (
                <p className="text-xs text-muted">RFC: {order.customer.rfc}</p>
              ) : null}
            </div>
            <p className="mt-4 border-t border-ink/10 pt-3 text-[10px] text-muted">
              Creado {formatDateTime(order.createdAt)}
            </p>
          </div>

          <div className="admin-card">
            <h2 className="font-display text-2xl font-semibold">Cambiar estado</h2>
            <form action={changeOrderStatus} className="mt-3 space-y-2">
              <input type="hidden" name="ref" value={order.ref} />
              <select
                name="status"
                defaultValue={order.status}
                className="input py-2 text-xs"
              >
                <option value="draft">Borrador</option>
                <option value="confirmed">Confirmado</option>
                <option value="in_progress">En preparación</option>
                <option value="completed">Completado</option>
                <option value="cancelled">Cancelado</option>
              </select>
              <button type="submit" className="btn-primary btn-small w-full">
                Actualizar estado
              </button>
            </form>
            <p className="mt-2 text-[10px] leading-4 text-muted">
              En modo Odoo, confirmar o cancelar ejecuta la acción correspondiente
              en el ERP. Otros estados se registran como nota.
            </p>
          </div>

          <div className="admin-card">
            <h2 className="font-display text-2xl font-semibold">ERP</h2>
            <div className="mt-3 space-y-2">
              <p className="flex items-center gap-2 text-xs text-muted">
                <ReceiptText className="h-3.5 w-3.5 text-coral" />
                Factura: {order.invoiceStatus || "pendiente"}
              </p>
              {odoo && order.odooId ? (
                <a
                  href={`${odoo.url}/web#id=${order.odooId}&model=sale.order&view_type=form`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary btn-small w-full"
                >
                  Abrir en Odoo
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ) : (
                <p className="rounded-xl bg-lemon/20 px-3 py-2 text-[10px] text-ink/60">
                  Modo demo: configura Odoo para enlazar el pedido real.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

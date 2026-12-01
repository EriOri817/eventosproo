import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { getAllOrders } from "@/lib/odoo/repository";
import { formatCurrency, formatDateShort } from "@/lib/utils";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/account/order-badges";

export const metadata: Metadata = {
  title: "Pedidos",
};

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.toLowerCase() : "";
  const status = typeof params.status === "string" ? params.status : "";
  const orders = await getAllOrders().catch(() => []);
  const filtered = orders.filter((order) => {
    const matchesQuery =
      !query ||
      `${order.ref} ${order.customer.name} ${order.customer.email} ${order.event.type} ${order.event.venue}`
        .toLowerCase()
        .includes(query);
    const matchesStatus = !status || order.status === status;
    return matchesQuery && matchesStatus;
  });

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">ERP · Ventas</p>
          <h1 className="mt-1 font-display text-4xl font-semibold tracking-[-0.045em]">
            Pedidos.
          </h1>
          <p className="mt-1 text-sm text-muted">
            {orders.length} pedidos sincronizados con Odoo.
          </p>
        </div>
        <form className="flex flex-wrap gap-2" action="/admin/pedidos">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
            <input
              name="q"
              defaultValue={query}
              placeholder="Buscar referencia o cliente"
              className="input h-10 w-56 py-2 pl-9 text-xs"
            />
          </div>
          <select name="status" defaultValue={status} className="input h-10 w-36 py-2 text-xs">
            <option value="">Todos</option>
            <option value="draft">Borrador</option>
            <option value="confirmed">Confirmado</option>
            <option value="in_progress">En preparación</option>
            <option value="completed">Completado</option>
            <option value="cancelled">Cancelado</option>
          </select>
          <button type="submit" className="btn-primary btn-small">
            Filtrar
          </button>
        </form>
      </div>

      <div className="mt-5 admin-card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Referencia</th>
                <th>Cliente</th>
                <th>Evento</th>
                <th>Fecha evento</th>
                <th>Total</th>
                <th>Pago</th>
                <th>Estado</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {filtered.map((order) => (
                <tr key={order.ref}>
                  <td>
                    <Link
                      href={`/admin/pedidos/${order.ref}`}
                      className="font-bold text-ink hover:text-coral"
                    >
                      {order.ref}
                    </Link>
                    <span className="block text-[10px] text-muted">
                      {formatDateShort(order.createdAt)}
                    </span>
                  </td>
                  <td>
                    <span className="block text-xs font-semibold">{order.customer.name}</span>
                    <span className="block text-[10px] text-muted">{order.customer.email}</span>
                  </td>
                  <td>
                    <span className="block text-xs font-semibold capitalize">{order.event.type}</span>
                    <span className="block text-[10px] text-muted">
                      {order.event.guests} invitados
                    </span>
                  </td>
                  <td className="text-xs">{formatDateShort(order.event.date)}</td>
                  <td className="font-bold">{formatCurrency(order.total)}</td>
                  <td>
                    <PaymentStatusBadge status={order.paymentStatus} />
                  </td>
                  <td>
                    <OrderStatusBadge order={order} />
                  </td>
                  <td>
                    <Link
                      href={`/admin/pedidos/${order.ref}`}
                      className="text-[10px] font-bold text-coral"
                    >
                      Ver
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!filtered.length ? (
          <p className="p-8 text-center text-sm text-muted">
            No hay pedidos con esos filtros.
          </p>
        ) : null}
      </div>
    </div>
  );
}

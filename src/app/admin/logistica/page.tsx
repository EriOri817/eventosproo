import type { Metadata } from "next";
import Link from "next/link";
import {
  CalendarDays,
  CheckSquare,
  Clock3,
  MapPin,
  Truck,
  Users,
} from "lucide-react";
import { getAllOrders, getOdooEmployees } from "@/lib/odoo/repository";
import { formatDateShort, todayISO } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Logística",
};

export const dynamic = "force-dynamic";

const checklist = [
  "Confirmar sede y accesos",
  "Validar montaje y desmontaje",
  "Asignar staff y uniformes",
  "Confirmar proveedores",
  "Revisar inventario y transporte",
  "Confirmar itinerario con cliente",
];

export default async function AdminLogisticsPage() {
  const [orders, employees] = await Promise.all([
    getAllOrders().catch(() => []),
    getOdooEmployees().catch(() => []),
  ]);
  const upcoming = orders
    .filter(
      (order) =>
        order.event.date >= todayISO() &&
        !["cancelled", "completed"].includes(order.status),
    )
    .sort((a, b) => a.event.date.localeCompare(b.event.date));

  return (
    <div>
      <div>
        <p className="eyebrow">SCM · Logística</p>
        <h1 className="mt-1 font-display text-4xl font-semibold tracking-[-0.045em]">
          Eventos en movimiento.
        </h1>
        <p className="mt-1 text-sm text-muted">
          Próximos eventos, recursos asignados y checklist operativo.
        </p>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {[
          { label: "Eventos próximos", value: upcoming.length, icon: <CalendarDays className="h-4 w-4" /> },
          { label: "Staff disponible", value: employees.length, icon: <Users className="h-4 w-4" /> },
          { label: "Checklist activos", value: upcoming.length * checklist.length, icon: <CheckSquare className="h-4 w-4" /> },
        ].map((stat) => (
          <div key={stat.label} className="admin-card flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-aqua/10 text-[#00776e]">
              {stat.icon}
            </span>
            <div>
              <p className="font-display text-2xl font-semibold">{stat.value}</p>
              <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-muted">
                {stat.label}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-5 space-y-4">
        {upcoming.length ? (
          upcoming.map((order) => {
            const staffItems = order.items.filter((item) => item.kind === "staff");
            const productItems = order.items.filter((item) => item.kind !== "staff");
            return (
              <div key={order.ref} className="admin-card">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-coral/10 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-coral">
                        {formatDateShort(order.event.date)}
                      </span>
                      <span className="text-[10px] font-bold text-muted">
                        {order.event.startTime} – {order.event.endTime}
                      </span>
                      <span className="text-[10px] font-semibold capitalize text-ink/60">
                        {order.event.type} · {order.event.guests} invitados
                      </span>
                    </div>
                    <h2 className="mt-2 font-display text-2xl font-semibold">
                      {order.customer.name}
                    </h2>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
                      <MapPin className="h-3.5 w-3.5" />
                      {order.event.venue || "Sede por definir"} · {order.event.city}
                    </p>
                  </div>
                  <Link
                    href={`/admin/pedidos/${order.ref}`}
                    className="btn-secondary btn-small"
                  >
                    Ver pedido
                  </Link>
                </div>

                <div className="mt-4 grid gap-3 border-t border-ink/10 pt-4 md:grid-cols-3">
                  <div className="rounded-xl bg-[#faf7f3] p-3">
                    <p className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.12em] text-muted">
                      <Truck className="h-3 w-3" />
                      Recursos
                    </p>
                    <ul className="mt-2 space-y-1 text-[11px] text-ink/70">
                      {productItems.slice(0, 4).map((item) => (
                        <li key={item.sku}>
                          {item.quantity} × {item.name}
                        </li>
                      ))}
                      {!productItems.length ? <li>Sin productos cargados</li> : null}
                    </ul>
                  </div>
                  <div className="rounded-xl bg-[#faf7f3] p-3">
                    <p className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.12em] text-muted">
                      <Users className="h-3 w-3" />
                      Personal
                    </p>
                    <ul className="mt-2 space-y-1 text-[11px] text-ink/70">
                      {staffItems.slice(0, 4).map((item) => (
                        <li key={item.sku}>
                          {item.quantity} × {item.name} ({item.hours ?? 4} h)
                        </li>
                      ))}
                      {!staffItems.length ? <li>Sin personal asignado</li> : null}
                    </ul>
                  </div>
                  <div className="rounded-xl bg-[#faf7f3] p-3">
                    <p className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.12em] text-muted">
                      <Clock3 className="h-3 w-3" />
                      Checklist
                    </p>
                    <ul className="mt-2 space-y-1 text-[11px] text-ink/70">
                      {checklist.slice(0, 4).map((item) => (
                        <li key={item} className="flex items-start gap-1.5">
                          <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-aqua" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="admin-card p-10 text-center">
            <p className="font-display text-2xl font-semibold">
              No hay eventos próximos
            </p>
            <p className="mt-2 text-sm text-muted">
              Cuando se confirmen pedidos con fecha futura aparecerán aquí.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

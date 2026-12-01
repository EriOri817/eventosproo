import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, Clock3, UserRound } from "lucide-react";
import { getCatalogItems, getOdooEmployees, getAllOrders } from "@/lib/odoo/repository";
import { formatCurrency } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Personal",
};

export const dynamic = "force-dynamic";

export default async function AdminStaffPage() {
  const [items, employees, orders] = await Promise.all([
    getCatalogItems().catch(() => []),
    getOdooEmployees().catch(() => []),
    getAllOrders().catch(() => []),
  ]);
  const staff = items.filter((item) => item.kind === "staff");
  const bookings = new Map<string, { count: number; revenue: number }>();
  for (const order of orders) {
    for (const item of order.items.filter((line) => line.kind === "staff")) {
      const current = bookings.get(item.sku) ?? { count: 0, revenue: 0 };
      bookings.set(item.sku, {
        count: current.count + item.quantity,
        revenue: current.revenue + item.total,
      });
    }
  }

  return (
    <div>
      <div>
        <p className="eyebrow">SCM · Personal</p>
        <h1 className="mt-1 font-display text-4xl font-semibold tracking-[-0.045em]">
          Equipo y asignaciones.
        </h1>
        <p className="mt-1 text-sm text-muted">
          Personal contratable, empleados de Odoo y demanda por evento.
        </p>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {[
          { label: "Perfiles activos", value: staff.length },
          { label: "Empleados Odoo", value: employees.length },
          { label: "Asignaciones", value: Array.from(bookings.values()).reduce((sum, item) => sum + item.count, 0) },
        ].map((stat) => (
          <div key={stat.label} className="admin-card">
            <p className="font-display text-3xl font-semibold">{stat.value}</p>
            <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-muted">
              {stat.label}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="admin-card overflow-hidden p-0">
          <div className="border-b border-ink/10 px-5 py-4">
            <h2 className="font-display text-2xl font-semibold">Personal contratable</h2>
            <p className="text-[10px] text-muted">
              Tarifas por hora y demanda acumulada.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Perfil</th>
                  <th>Rol</th>
                  <th>Tarifa</th>
                  <th>Asignaciones</th>
                  <th>Ingresos</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {staff.map((member) => {
                  const booking = bookings.get(member.sku) ?? { count: 0, revenue: 0 };
                  return (
                    <tr key={member.sku}>
                      <td>
                        <span className="text-xs font-semibold">{member.name}</span>
                        <span className="block text-[9px] text-muted">{member.sku}</span>
                      </td>
                      <td className="text-xs">{member.role ?? member.category}</td>
                      <td className="text-xs font-bold">
                        {formatCurrency(member.price)}/h
                      </td>
                      <td className="text-xs">{booking.count}</td>
                      <td className="text-xs font-bold">{formatCurrency(booking.revenue)}</td>
                      <td>
                        <Link
                          href={`/catalogo/${member.slug}`}
                          className="text-[10px] font-bold text-coral"
                        >
                          Ver
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="admin-card">
          <h2 className="font-display text-2xl font-semibold">Empleados en Odoo</h2>
          <p className="text-[10px] text-muted">
            Directorio sincronizado desde el ERP.
          </p>
          <div className="mt-3 space-y-2">
            {employees.slice(0, 8).map((employee) => (
              <div key={employee.id} className="flex items-center gap-2 rounded-xl bg-[#faf7f3] px-3 py-2">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-white text-coral">
                  <UserRound className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold">{employee.name}</p>
                  <p className="truncate text-[10px] text-muted">
                    {employee.job} · {employee.department}
                  </p>
                </div>
                <BadgeCheck className="h-4 w-4 text-aqua" />
              </div>
            ))}
            {!employees.length ? (
              <p className="rounded-xl bg-lemon/20 px-3 py-2 text-[10px] text-ink/60">
                Sin empleados en Odoo. Configura el módulo Empleados.
              </p>
            ) : null}
          </div>
          <div className="mt-4 rounded-xl bg-cream p-3 text-[10px] leading-5 text-muted">
            <p className="flex items-center gap-1.5 font-bold text-ink">
              <Clock3 className="h-3.5 w-3.5 text-coral" />
              Cómo se asigna
            </p>
            <p className="mt-1">
              El personal se contrata como línea de servicio por hora dentro del
              pedido. La logística muestra cuántas personas y horas requiere cada
              evento.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

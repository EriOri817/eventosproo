import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeDollarSign,
  Boxes,
  CalendarDays,
  ClipboardList,
  PackageSearch,
  PlugZap,
  ShoppingBag,
  TrendingUp,
  UsersRound,
} from "lucide-react";
import { getDashboardData } from "@/lib/admin-data";
import { formatCurrency, formatDateShort } from "@/lib/utils";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/account/order-badges";

export const metadata: Metadata = {
  title: "Dashboard",
};

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const data = await getDashboardData();
  const maxRevenue = Math.max(...data.monthlyRevenue.map((month) => month.value), 1);
  const totalMonth = data.monthlyRevenue.at(-1)?.value ?? 0;
  const previousMonth = data.monthlyRevenue.at(-2)?.value ?? 0;
  const growth =
    previousMonth > 0
      ? Math.round(((totalMonth - previousMonth) / previousMonth) * 100)
      : 0;

  const kpis = [
    {
      label: "Ingresos cobrados",
      value: formatCurrency(data.revenue),
      icon: <BadgeDollarSign className="h-5 w-5" />,
      detail: `${growth >= 0 ? "+" : ""}${growth}% vs mes anterior`,
      tone: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Pedidos",
      value: data.orders,
      icon: <ShoppingBag className="h-5 w-5" />,
      detail: `${data.upcomingEvents} eventos próximos`,
      tone: "bg-coral/10 text-coral",
    },
    {
      label: "Ticket promedio",
      value: formatCurrency(data.avgTicket),
      icon: <TrendingUp className="h-5 w-5" />,
      detail: "Por pedido pagado",
      tone: "bg-lemon/30 text-ink",
    },
    {
      label: "Leads activos",
      value: data.leads,
      icon: <UsersRound className="h-5 w-5" />,
      detail: "CRM sin cerrar",
      tone: "bg-aqua/10 text-[#00776e]",
    },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Resumen general</p>
          <h1 className="mt-1 font-display text-4xl font-semibold tracking-[-0.045em]">
            Todo tu negocio, de un vistazo.
          </h1>
          <p className="mt-1 text-sm text-muted">
            Ventas, eventos, CRM e inventario conectados con Odoo.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/pedidos" className="btn-primary btn-small">
            <ClipboardList className="h-3.5 w-3.5" />
            Ver pedidos
          </Link>
          <Link href="/admin/integraciones" className="btn-secondary btn-small">
            <PlugZap className="h-3.5 w-3.5" />
            Integraciones
          </Link>
        </div>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="admin-card">
            <div className="flex items-start justify-between gap-2">
              <span className={`grid h-10 w-10 place-items-center rounded-xl ${kpi.tone}`}>
                {kpi.icon}
              </span>
              <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-muted">
                {kpi.label}
              </span>
            </div>
            <p className="mt-4 font-display text-3xl font-semibold tracking-[-0.04em]">
              {kpi.value}
            </p>
            <p className="mt-1 text-[10px] text-muted">{kpi.detail}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.35fr_0.65fr]">
        <div className="admin-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
                Ingresos
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold">
                Últimos 6 meses
              </h2>
            </div>
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-bold text-emerald-700">
              {formatCurrency(data.revenue)} cobrados
            </span>
          </div>
          <div className="mt-8 flex h-52 items-end gap-3">
            {data.monthlyRevenue.map((month) => (
              <div key={month.month} className="flex flex-1 flex-col items-center gap-2">
                <div className="flex h-40 w-full items-end">
                  <div
                    className="w-full rounded-t-xl bg-gradient-to-t from-coral to-magenta transition-all"
                    style={{
                      height: `${Math.max(6, (month.value / maxRevenue) * 100)}%`,
                    }}
                    title={formatCurrency(month.value)}
                  />
                </div>
                <span className="text-[9px] font-bold uppercase tracking-[0.1em] text-muted">
                  {month.month}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="admin-card">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
            Accesos rápidos
          </p>
          <div className="mt-3 space-y-2">
            {[
              { href: "/admin/crm", label: "Pipeline CRM", icon: <UsersRound className="h-4 w-4" />, detail: `${data.leads} leads activos` },
              { href: "/admin/inventario", label: "Inventario", icon: <Boxes className="h-4 w-4" />, detail: `${data.lowStock.length} alertas de stock` },
              { href: "/admin/catalogo", label: "Catálogo", icon: <PackageSearch className="h-4 w-4" />, detail: "Productos y paquetes" },
              { href: "/admin/logistica", label: "Logística", icon: <CalendarDays className="h-4 w-4" />, detail: `${data.upcomingEvents} eventos próximos` },
            ].map((action) => (
              <Link
                key={action.href}
                href={action.href}
                className="flex items-center justify-between gap-3 rounded-xl border border-ink/5 bg-[#faf7f3] px-3 py-2.5 transition hover:border-ink/15 hover:bg-white"
              >
                <span className="flex items-center gap-2.5">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-white text-coral">
                    {action.icon}
                  </span>
                  <span>
                    <span className="block text-xs font-bold">{action.label}</span>
                    <span className="block text-[10px] text-muted">{action.detail}</span>
                  </span>
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 text-muted" />
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.35fr_0.65fr]">
        <div className="admin-card overflow-hidden p-0">
          <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
                Operación
              </p>
              <h2 className="font-display text-2xl font-semibold">Pedidos recientes</h2>
            </div>
            <Link href="/admin/pedidos" className="text-[10px] font-bold text-coral">
              Ver todos
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Referencia</th>
                  <th>Cliente</th>
                  <th>Evento</th>
                  <th>Total</th>
                  <th>Estado</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {data.recentOrders.map((order) => (
                  <tr key={order.ref}>
                    <td className="font-bold">{order.ref}</td>
                    <td>{order.customer.name}</td>
                    <td>
                      <span className="block text-xs font-semibold">{order.event.type}</span>
                      <span className="text-[10px] text-muted">
                        {formatDateShort(order.event.date)}
                      </span>
                    </td>
                    <td className="font-bold">{formatCurrency(order.total)}</td>
                    <td>
                      <div className="flex flex-wrap gap-1">
                        <OrderStatusBadge order={order} />
                        <PaymentStatusBadge status={order.paymentStatus} />
                      </div>
                    </td>
                    <td>
                      <Link
                        href={`/admin/pedidos/${order.ref}`}
                        className="text-[10px] font-bold text-coral"
                      >
                        Abrir
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-5">
          <div className="admin-card">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold">Leads recientes</h2>
              <Link href="/admin/crm" className="text-[10px] font-bold text-coral">
                CRM
              </Link>
            </div>
            <div className="mt-3 space-y-2">
              {data.recentLeads.map((lead) => (
                <div key={lead.id} className="flex items-center justify-between gap-2 rounded-xl bg-[#faf7f3] px-3 py-2">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold">{lead.name}</p>
                    <p className="text-[10px] text-muted">
                      {lead.eventType} · {lead.guests ?? "—"} invitados
                    </p>
                  </div>
                  <span className="rounded-full bg-white px-2 py-1 text-[9px] font-bold uppercase tracking-[0.08em] text-ink/60">
                    {lead.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="admin-card">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold">Stock bajo</h2>
              <Link href="/admin/inventario" className="text-[10px] font-bold text-coral">
                Inventario
              </Link>
            </div>
            <div className="mt-3 space-y-2">
              {data.lowStock.length ? (
                data.lowStock.map((item) => (
                  <div key={item.sku} className="rounded-xl bg-[#faf7f3] px-3 py-2">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-xs font-bold">{item.name}</p>
                      <span className="text-[10px] font-bold text-red-600">
                        {item.available} disp.
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-ink/10">
                      <div
                        className="h-full rounded-full bg-red-400"
                        style={{
                          width: `${Math.min(100, (item.available / Math.max(1, item.stock)) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                ))
              ) : (
                <p className="rounded-xl bg-emerald-50 px-3 py-2 text-[10px] font-semibold text-emerald-700">
                  Todo el inventario está por encima del punto de reorden.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5 rounded-2xl border border-aqua/20 bg-aqua/5 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-semibold text-ink/70">
            <strong>Tip:</strong> configura Odoo y Stripe en Vercel para operar
            con datos reales. En modo demo, los pedidos viven en memoria.
          </p>
          <Link href="/admin/integraciones" className="inline-flex items-center gap-1 text-xs font-bold text-[#00776e]">
            Revisar integraciones
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}

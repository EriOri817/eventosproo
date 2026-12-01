import type { Metadata } from "next";
import { Contact, Mail, Phone } from "lucide-react";
import { getCustomers } from "@/lib/odoo/repository";
import { formatCurrency, formatDateShort } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Clientes",
};

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  const customers = await getCustomers().catch(() => []);
  const total = customers.reduce((sum, customer) => sum + customer.totalSpent, 0);

  return (
    <div>
      <div>
        <p className="eyebrow">ERP · Clientes</p>
        <h1 className="mt-1 font-display text-4xl font-semibold tracking-[-0.045em]">
          Clientes y relaciones.
        </h1>
        <p className="mt-1 text-sm text-muted">
          Contactos sincronizados desde Odoo con historial de compra.
        </p>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {[
          { label: "Clientes", value: customers.length },
          { label: "Ingresos acumulados", value: formatCurrency(total) },
          { label: "Ticket promedio", value: formatCurrency(customers.length ? total / customers.length : 0) },
        ].map((stat) => (
          <div key={stat.label} className="admin-card">
            <p className="font-display text-3xl font-semibold">{stat.value}</p>
            <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-muted">
              {stat.label}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-5 admin-card overflow-hidden p-0">
        <div className="border-b border-ink/10 px-5 py-4">
          <h2 className="font-display text-2xl font-semibold">Directorio</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Cliente</th>
                <th>Contacto</th>
                <th>Pedidos</th>
                <th>Total gastado</th>
                <th>Última actividad</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((customer) => (
                <tr key={customer.email || customer.name}>
                  <td>
                    <div className="flex items-center gap-2">
                      <span className="grid h-8 w-8 place-items-center rounded-full bg-cream text-coral">
                        <Contact className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-xs font-bold">{customer.name}</p>
                        {customer.company ? (
                          <p className="text-[9px] text-muted">{customer.company}</p>
                        ) : null}
                      </div>
                    </div>
                  </td>
                  <td>
                    <p className="flex items-center gap-1 text-[11px] text-muted">
                      <Mail className="h-3 w-3" />
                      {customer.email || "—"}
                    </p>
                    <p className="flex items-center gap-1 text-[11px] text-muted">
                      <Phone className="h-3 w-3" />
                      {customer.phone || "—"}
                    </p>
                  </td>
                  <td className="text-xs font-bold">{customer.orders}</td>
                  <td className="text-xs font-bold">
                    {formatCurrency(customer.totalSpent)}
                  </td>
                  <td className="text-xs text-muted">
                    {formatDateShort(customer.lastOrder)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!customers.length ? (
          <p className="p-8 text-center text-sm text-muted">
            Sin clientes todavía. Los pedidos crean contactos en Odoo.
          </p>
        ) : null}
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import { AlertCircle, CircleDollarSign, ReceiptText } from "lucide-react";
import { getInvoices } from "@/lib/odoo/repository";
import { formatCurrency, formatDateShort } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Facturas",
};

export const dynamic = "force-dynamic";

const labels: Record<string, string> = {
  draft: "Borrador",
  posted: "Emitida",
  paid: "Pagada",
  overdue: "Vencida",
  cancelled: "Cancelada",
};

const colors: Record<string, string> = {
  draft: "bg-ink/5 text-ink/60",
  posted: "bg-aqua/10 text-[#00776e]",
  paid: "bg-emerald-100 text-emerald-700",
  overdue: "bg-red-50 text-red-700",
  cancelled: "bg-ink/5 text-ink/60",
};

export default async function AdminInvoicesPage() {
  const invoices = await getInvoices().catch(() => []);
  const total = invoices.reduce((sum, invoice) => sum + invoice.total, 0);
  const overdue = invoices.filter((invoice) => invoice.status === "overdue");
  const paid = invoices.filter((invoice) => invoice.status === "paid");

  return (
    <div>
      <div>
        <p className="eyebrow">ERP · Facturación</p>
        <h1 className="mt-1 font-display text-4xl font-semibold tracking-[-0.045em]">
          Facturas.
        </h1>
        <p className="mt-1 text-sm text-muted">
          Comprobantes generados desde Odoo y estado de cobro.
        </p>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {[
          { label: "Facturado", value: formatCurrency(total), icon: <CircleDollarSign className="h-4 w-4" /> },
          { label: "Pagadas", value: paid.length, icon: <ReceiptText className="h-4 w-4" /> },
          { label: "Vencidas", value: overdue.length, icon: <AlertCircle className="h-4 w-4" /> },
        ].map((stat) => (
          <div key={stat.label} className="admin-card flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-coral/10 text-coral">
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

      <div className="mt-5 admin-card overflow-hidden p-0">
        <div className="border-b border-ink/10 px-5 py-4">
          <h2 className="font-display text-2xl font-semibold">Comprobantes</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Factura</th>
                <th>Cliente</th>
                <th>Fecha</th>
                <th>Vence</th>
                <th>Total</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((invoice) => (
                <tr key={invoice.id}>
                  <td className="font-bold">{invoice.number}</td>
                  <td className="text-xs">{invoice.customer}</td>
                  <td className="text-xs">{formatDateShort(invoice.date)}</td>
                  <td className="text-xs">{formatDateShort(invoice.dueDate)}</td>
                  <td className="text-xs font-bold">{formatCurrency(invoice.total)}</td>
                  <td>
                    <span className={`rounded-full px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.08em] ${colors[invoice.status] ?? "bg-ink/5"}`}>
                      {labels[invoice.status] ?? invoice.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!invoices.length ? (
          <p className="p-8 text-center text-sm text-muted">
            Sin facturas. Se crean desde Odoo al confirmar pedidos.
          </p>
        ) : null}
      </div>
    </div>
  );
}

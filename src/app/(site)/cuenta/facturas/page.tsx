import type { Metadata } from "next";
import Link from "next/link";
import { Download, ReceiptText } from "lucide-react";
import { requireSession } from "@/lib/auth";
import { getInvoices } from "@/lib/odoo/repository";
import { formatCurrency, formatDateShort } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Mis facturas",
};

export const dynamic = "force-dynamic";

const statusLabels: Record<string, string> = {
  draft: "Borrador",
  posted: "Emitida",
  paid: "Pagada",
  overdue: "Vencida",
  cancelled: "Cancelada",
};

export default async function AccountInvoicesPage() {
  const session = await requireSession("/cuenta/facturas");
  const invoices = (await getInvoices().catch(() => [])).filter((invoice) =>
    invoice.customer.toLowerCase().includes(session.name.split(" ")[0].toLowerCase()),
  );

  return (
    <div>
      <p className="eyebrow">Facturas</p>
      <h1 className="mt-2 font-display text-4xl font-semibold tracking-[-0.04em]">
        Tus comprobantes fiscales.
      </h1>
      <p className="mt-2 text-sm text-muted">
        Las facturas se generan desde Odoo y quedan vinculadas a tu pedido.
      </p>

      {invoices.length ? (
        <div className="mt-6 overflow-hidden rounded-2xl border border-ink/10 bg-white">
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Factura</th>
                  <th>Fecha</th>
                  <th>Vence</th>
                  <th>Total</th>
                  <th>Estado</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {invoices.map((invoice) => (
                  <tr key={invoice.id}>
                    <td className="font-bold">{invoice.number}</td>
                    <td>{formatDateShort(invoice.date)}</td>
                    <td>{formatDateShort(invoice.dueDate)}</td>
                    <td className="font-bold">{formatCurrency(invoice.total)}</td>
                    <td>
                      <span className="rounded-full bg-ink/5 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-ink/60">
                        {statusLabels[invoice.status] ?? invoice.status}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="inline-flex items-center gap-1 text-xs font-bold text-coral"
                        title="La descarga se habilita desde Odoo"
                      >
                        <Download className="h-3.5 w-3.5" />
                        PDF
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="mt-8 card p-10 text-center">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-lemon/30 text-ink">
            <ReceiptText className="h-7 w-7" />
          </span>
          <h2 className="mt-4 font-display text-2xl font-semibold">
            Sin facturas por ahora
          </h2>
          <p className="mt-2 text-sm text-muted">
            Si necesitas factura, captura tu RFC al pagar o contáctanos.
          </p>
          <Link href="/contacto" className="btn-secondary mt-5">
            Solicitar factura
          </Link>
        </div>
      )}
    </div>
  );
}

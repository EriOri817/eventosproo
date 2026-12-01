import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Mail, Phone, Plus, Sparkles, UsersRound } from "lucide-react";
import { getAllLeads } from "@/lib/odoo/repository";
import { formatCurrency, formatDateShort } from "@/lib/utils";
import { changeLeadStatus } from "@/app/admin/crm/actions";
import type { Lead, LeadStatus } from "@/types";

export const metadata: Metadata = {
  title: "CRM",
};

export const dynamic = "force-dynamic";

const columns: { id: LeadStatus; label: string; tone: string }[] = [
  { id: "new", label: "Nuevos", tone: "border-t-coral" },
  { id: "contacted", label: "Contactados", tone: "border-t-lemon" },
  { id: "quoted", label: "Cotizados", tone: "border-t-aqua" },
  { id: "won", label: "Ganados", tone: "border-t-emerald-400" },
  { id: "lost", label: "Perdidos", tone: "border-t-ink/30" },
];

function LeadCard({ lead }: { lead: Lead }) {
  return (
    <div className="rounded-2xl border border-ink/10 bg-white p-3 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-bold">{lead.name}</p>
          <p className="text-[10px] text-muted capitalize">
            {lead.eventType} · {lead.guests ?? "—"} invitados
          </p>
        </div>
        {lead.budget ? (
          <span className="rounded-full bg-lemon/30 px-2 py-0.5 text-[9px] font-bold text-ink">
            {formatCurrency(lead.budget)}
          </span>
        ) : null}
      </div>
      <p className="mt-2 line-clamp-2 text-[10px] leading-4 text-muted">
        {lead.message}
      </p>
      <div className="mt-2 space-y-1 text-[10px] text-muted">
        <p className="flex items-center gap-1.5">
          <Mail className="h-3 w-3" />
          <span className="truncate">{lead.email}</span>
        </p>
        <p className="flex items-center gap-1.5">
          <Phone className="h-3 w-3" />
          {lead.phone}
        </p>
        <p className="flex items-center gap-1.5">
          <Sparkles className="h-3 w-3" />
          {lead.source} · {formatDateShort(lead.createdAt)}
        </p>
      </div>
      <form action={changeLeadStatus} className="mt-3 flex gap-1 border-t border-ink/5 pt-2">
        <input type="hidden" name="id" value={lead.id} />
        <select
          name="status"
          defaultValue={lead.status}
          className="w-full rounded-lg border border-ink/10 bg-[#faf7f3] px-2 py-1 text-[10px] font-semibold"
          aria-label={`Cambiar etapa de ${lead.name}`}
        >
          {columns.map((column) => (
            <option key={column.id} value={column.id}>
              {column.label}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="rounded-lg bg-ink px-2 py-1 text-[10px] font-bold text-cream"
        >
          Mover
        </button>
      </form>
    </div>
  );
}

export default async function AdminCrmPage() {
  const leads = await getAllLeads().catch(() => []);
  const active = leads.filter((lead) => lead.status !== "lost");
  const totalBudget = active.reduce((sum, lead) => sum + (lead.budget ?? 0), 0);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">CRM</p>
          <h1 className="mt-1 font-display text-4xl font-semibold tracking-[-0.045em]">
            Pipeline de oportunidades.
          </h1>
          <p className="mt-1 text-sm text-muted">
            {active.length} leads activos · {formatCurrency(totalBudget)} en
            oportunidades.
          </p>
        </div>
        <Link href="/contacto" className="btn-primary btn-small">
          <Plus className="h-3.5 w-3.5" />
          Nuevo lead
        </Link>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {[
          { label: "Leads este mes", value: leads.length, icon: <UsersRound className="h-4 w-4" /> },
          { label: "Tasa de cierre", value: `${leads.length ? Math.round((leads.filter((lead) => lead.status === "won").length / leads.length) * 100) : 0}%`, icon: <ArrowUpRight className="h-4 w-4" /> },
          { label: "Pipeline estimado", value: formatCurrency(totalBudget), icon: <Sparkles className="h-4 w-4" /> },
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

      <div className="mt-5 grid gap-3 lg:grid-cols-5">
        {columns.map((column) => {
          const columnLeads = leads.filter((lead) => lead.status === column.id);
          return (
            <div
              key={column.id}
              className={`rounded-2xl border border-ink/10 border-t-4 bg-[#faf7f3] p-2.5 ${column.tone}`}
            >
              <div className="flex items-center justify-between px-1 py-1">
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink/60">
                  {column.label}
                </p>
                <span className="rounded-full bg-white px-2 py-0.5 text-[9px] font-bold">
                  {columnLeads.length}
                </span>
              </div>
              <div className="mt-2 space-y-2">
                {columnLeads.map((lead) => (
                  <LeadCard key={lead.id} lead={lead} />
                ))}
                {!columnLeads.length ? (
                  <p className="rounded-xl border border-dashed border-ink/15 p-3 text-center text-[10px] text-muted">
                    Sin leads
                  </p>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

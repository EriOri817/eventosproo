import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, MessageCircle, Sparkles } from "lucide-react";
import { requireSession } from "@/lib/auth";
import { getAllLeads } from "@/lib/odoo/repository";
import { formatDateShort } from "@/lib/utils";
import { Badge } from "@/components/ui/section-heading";

export const metadata: Metadata = {
  title: "Mis cotizaciones",
};

export const dynamic = "force-dynamic";

const statusLabels: Record<string, string> = {
  new: "Nueva",
  contacted: "Contactada",
  quoted: "Cotizada",
  won: "Ganada",
  lost: "Cerrada",
};

export default async function AccountQuotesPage() {
  const session = await requireSession("/cuenta/cotizaciones");
  const leads = (await getAllLeads().catch(() => [])).filter(
    (lead) => lead.email.toLowerCase() === session.email.toLowerCase(),
  );

  return (
    <div>
      <p className="eyebrow">Cotizaciones</p>
      <h1 className="mt-2 font-display text-4xl font-semibold tracking-[-0.04em]">
        Ideas que ya empezamos a trabajar.
      </h1>
      <p className="mt-2 text-sm text-muted">
        Aquí ves las solicitudes que enviaste desde el cotizador o el formulario
        de contacto.
      </p>

      {leads.length ? (
        <div className="mt-6 space-y-3">
          {leads.map((lead) => (
            <div
              key={lead.id}
              className="rounded-2xl border border-ink/10 bg-white p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-magenta">
                    {lead.eventType} · {lead.guests ?? "—"} invitados
                  </p>
                  <p className="mt-1 font-display text-xl font-semibold">
                    {lead.eventDate
                      ? formatDateShort(lead.eventDate)
                      : "Fecha por definir"}
                  </p>
                  <p className="mt-1 text-xs text-muted">{lead.message}</p>
                </div>
                <Badge tone={lead.status === "won" ? "aqua" : "lemon"}>
                  {statusLabels[lead.status] ?? lead.status}
                </Badge>
              </div>
              <div className="mt-3 flex items-center gap-3 border-t border-ink/10 pt-3 text-[11px] text-muted">
                <span className="flex items-center gap-1">
                  <CalendarDays className="h-3.5 w-3.5" />
                  {formatDateShort(lead.createdAt)}
                </span>
                <span className="flex items-center gap-1">
                  <Sparkles className="h-3.5 w-3.5" />
                  {lead.source}
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-8 card p-10 text-center">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-lemon/30 text-ink">
            <MessageCircle className="h-7 w-7" />
          </span>
          <h2 className="mt-4 font-display text-2xl font-semibold">
            Aún no hay cotizaciones
          </h2>
          <p className="mt-2 text-sm text-muted">
            Cuéntanos tu idea y te enviamos una propuesta.
          </p>
          <Link href="/cotizador" className="btn-primary mt-5">
            Ir al cotizador
          </Link>
        </div>
      )}
    </div>
  );
}

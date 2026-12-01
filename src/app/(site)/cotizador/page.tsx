import type { Metadata } from "next";
import { Sparkles } from "lucide-react";
import { eventTypes } from "@/data/catalog";
import { getCatalogItems } from "@/lib/odoo/repository";
import { QuoteWizard } from "@/components/site/quote-wizard";
import { Badge } from "@/components/ui/section-heading";

export const metadata: Metadata = {
  title: "Cotiza tu evento",
  description:
    "Cuéntanos fecha, invitados y estilo. Arma tu cotización con paquetes, productos, servicios y personal.",
};

const extraSkus = [
  "PRD-FLORES",
  "SRV-BARRA",
  "SRV-FOTO",
  "PRD-PISTA",
  "SRV-DJ",
  "SRV-VIDEO",
  "PRD-FOTOBOOTH",
  "PRD-HUMO",
];

export default async function CotizadorPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const items = await getCatalogItems();
  const packages = items.filter((item) => item.kind === "package");
  const extras = extraSkus
    .map((sku) => items.find((item) => item.sku === sku))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));
  const type = typeof params.type === "string" ? params.type : undefined;
  const date = typeof params.date === "string" ? params.date : undefined;
  const guests = Number(params.guests) || 100;

  return (
    <>
      <section className="relative overflow-hidden border-b border-ink/10">
        <div className="pointer-events-none absolute -right-20 top-0 h-80 w-80 rounded-full bg-coral/15 blur-3xl" />
        <div className="page-shell py-12 lg:py-16">
          <Badge tone="coral">
            <Sparkles className="h-3 w-3" />
            Cotizador inteligente
          </Badge>
          <h1 className="display-title mt-4 max-w-4xl">
            Cuéntanos tu idea.
            <span className="gradient-text"> Nosotros hacemos los números.</span>
          </h1>
          <p className="body-copy mt-4 max-w-2xl">
            Arma una propuesta en minutos: elige paquete, extras y fecha. Te
            enviamos una cotización detallada o puedes llevarla directo al
            carrito.
          </p>
        </div>
      </section>

      <section className="section-space">
        <div className="page-shell">
          <QuoteWizard
            packages={packages}
            extras={extras}
            eventTypes={eventTypes}
            initial={{ type, date, guests }}
          />
        </div>
      </section>
    </>
  );
}

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import type { CatalogItem } from "@/types";
import { eventTypes } from "@/data/catalog";
import { getCatalogItems } from "@/lib/odoo/repository";
import { CatalogExplorer } from "@/components/site/catalog-explorer";
import { Badge } from "@/components/ui/section-heading";

export async function CollectionPage({
  kind,
  eyebrow,
  title,
  description,
  image,
  bullets,
}: {
  kind: CatalogItem["kind"];
  eyebrow: string;
  title: string;
  description: string;
  image: string;
  bullets: string[];
}) {
  const all = await getCatalogItems();
  const items = all.filter((item) => item.kind === kind);

  return (
    <>
      <section className="relative overflow-hidden border-b border-ink/10">
        <div className="pointer-events-none absolute -right-20 top-0 h-80 w-80 rounded-full bg-lemon/30 blur-3xl" />
        <div className="page-shell relative grid gap-8 py-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:py-16">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-muted">
              <Link href="/" className="hover:text-ink">
                Inicio
              </Link>
              <span>/</span>
              <span className="text-ink">{title}</span>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <Badge tone="coral">
                <Sparkles className="h-3 w-3" />
                {eyebrow}
              </Badge>
              <Badge tone="aqua">Cotización sin costo</Badge>
            </div>
            <h1 className="display-title mt-5">{title}</h1>
            <p className="body-copy mt-4 max-w-2xl">{description}</p>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
              {bullets.map((bullet) => (
                <span
                  key={bullet}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-ink/65"
                >
                  <Check className="h-3.5 w-3.5 text-aqua" />
                  {bullet}
                </span>
              ))}
            </div>
          </div>
          <div className="relative hidden aspect-[4/3] overflow-hidden rounded-[2rem] border-4 border-white shadow-xl lg:block">
            <Image
              src={image}
              alt={title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 45vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/40 to-transparent" />
            <div className="absolute bottom-4 left-4 rounded-full bg-cream/95 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-ink">
              {items.length} opciones
            </div>
          </div>
        </div>
      </section>

      <section className="section-space">
        <div className="page-shell">
          <CatalogExplorer
            items={items}
            eventTypeOptions={eventTypes.map((event) => ({
              id: event.id,
              name: event.name,
            }))}
          />
        </div>
      </section>

      <section className="pb-16">
        <div className="page-shell">
          <div className="flex flex-col items-start justify-between gap-5 rounded-3xl bg-ink px-6 py-8 text-cream sm:flex-row sm:items-center sm:px-10">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-lemon">
                ¿No sabes qué elegir?
              </p>
              <p className="mt-2 font-display text-2xl font-semibold">
                Armamos una propuesta contigo.
              </p>
              <p className="mt-1 text-sm text-cream/60">
                Cuéntanos fecha, invitados y estilo; te enviamos opciones.
              </p>
            </div>
            <Link href="/cotizador" className="btn bg-cream text-ink hover:bg-lemon">
              Ir al cotizador
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

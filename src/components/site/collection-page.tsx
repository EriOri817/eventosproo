import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { CatalogItem } from "@/types";
import { eventTypes } from "@/data/catalog";
import { getCatalogItems } from "@/lib/odoo/repository";
import { CatalogExplorer } from "@/components/site/catalog-explorer";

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
      <section className="border-b border-ink/10">
        <div className="page-shell grid gap-10 py-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-20">
          <div>
            <div className="flex items-center gap-2 text-sm text-muted">
              <Link href="/" className="hover:text-ink">
                Inicio
              </Link>
              <span>/</span>
              <span className="text-ink">{title}</span>
            </div>
            <p className="eyebrow mt-6">{eyebrow}</p>
            <h1 className="display-title mt-2 max-w-2xl">{title}</h1>
            <p className="body-copy mt-4 max-w-2xl">{description}</p>
            <p className="mt-6 text-sm text-muted">{bullets.join(" · ")}</p>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-ink/5">
            <Image
              src={image}
              alt={title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 45vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="page-shell">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="display-title">{items.length} opciones</h2>
              <p className="mt-2 text-sm text-muted">
                Precios en MXN antes de IVA. Puedes combinarlos en el carrito.
              </p>
            </div>
            <Link href="/cotizador" className="btn-primary">
              Cotizar evento
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <CatalogExplorer
            items={items}
            eventTypeOptions={eventTypes.map((event) => ({
              id: event.id,
              name: event.name,
            }))}
          />
        </div>
      </section>

      <section className="pb-16 lg:pb-24">
        <div className="page-shell">
          <div className="flex flex-col items-start justify-between gap-5 rounded-xl bg-ink px-6 py-8 text-cream sm:flex-row sm:items-center sm:px-10">
            <div>
              <p className="text-sm text-cream/55">Asesoría</p>
              <p className="mt-2 font-display text-3xl leading-tight">
                Armamos la propuesta contigo.
              </p>
              <p className="mt-1 text-sm text-cream/60">
                Cuéntanos fecha, invitados y estilo; revisamos disponibilidad.
              </p>
            </div>
            <Link href="/cotizador" className="btn-primary bg-cream text-ink hover:bg-lemon">
              Cotizar evento
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

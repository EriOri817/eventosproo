import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  CalendarDays,
  Check,
  ChevronRight,
  Clock3,
  MapPin,
  ShieldCheck,
  Users,
} from "lucide-react";
import { getRelatedItems } from "@/data/catalog";
import { getCatalogItems } from "@/lib/odoo/repository";
import { formatCurrency } from "@/lib/utils";
import { ItemPurchasePanel } from "@/components/site/item-purchase-panel";
import { CatalogCard } from "@/components/site/catalog-card";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const items = await getCatalogItems();
  const item = items.find((candidate) => candidate.slug === slug);
  if (!item) return { title: "Opción no encontrada" };
  return {
    title: item.name,
    description: item.shortDescription,
  };
}

export default async function CatalogItemPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const items = await getCatalogItems();
  const item = items.find((candidate) => candidate.slug === slug);
  if (!item) notFound();

  const related = getRelatedItems(item, 3);
  const kindLabel =
    item.kind === "package"
      ? "Paquete"
      : item.kind === "staff"
        ? "Personal"
        : item.kind === "service"
          ? "Servicio"
          : "Producto";

  return (
    <>
      <div className="border-b border-ink/10">
        <div className="page-shell flex items-center gap-1.5 overflow-x-auto py-3 text-xs font-semibold text-muted">
          <Link href="/" className="hover:text-ink">
            Inicio
          </Link>
          <ChevronRight className="h-3 w-3" />
          <Link
            href={
              item.kind === "package"
                ? "/paquetes"
                : item.kind === "staff"
                  ? "/personal"
                  : item.kind === "service"
                    ? "/servicios"
                    : "/productos"
            }
            className="hover:text-ink"
          >
            {kindLabel}
          </Link>
          <ChevronRight className="h-3 w-3" />
          <span className="truncate text-ink">{item.name}</span>
        </div>
      </div>

      <section className="section-space">
        <div className="page-shell grid gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-ink/10 bg-ink/5">
              <Image
                src={item.image}
                alt={item.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 55vw"
                className="object-cover"
              />
            </div>

            {item.gallery?.length ? (
              <div className="mt-3 grid grid-cols-3 gap-3">
                {item.gallery.slice(0, 3).map((image) => (
                  <div
                    key={image}
                    className="relative aspect-[4/3] overflow-hidden rounded-lg border border-ink/10 bg-ink/5"
                  >
                    <Image
                      src={image}
                      alt={`${item.name} — detalle`}
                      fill
                      sizes="20vw"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          <div>
            <p className="text-sm text-muted">{item.category}</p>
            <h1 className="display-title mt-2">{item.name}</h1>
            <p className="body-copy mt-4">{item.shortDescription}</p>

            <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-muted">
              {item.duration ? (
                <span className="inline-flex items-center gap-1.5">
                  <Clock3 className="h-4 w-4" />
                  {item.duration}
                </span>
              ) : null}
              {item.minGuests ? (
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-4 w-4" />
                  Desde {item.minGuests} invitados
                </span>
              ) : null}
            </div>

            <div className="mt-6">
              <ItemPurchasePanel item={item} />
            </div>

            <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-2 text-xs text-muted">
              <span className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-aqua" />
                Pago con Stripe
              </span>
              <span className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-coral" />
                Cobertura CDMX y EDOMEX
              </span>
              <span className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-tangerine" />
                Sujeto a disponibilidad
              </span>
              <span className="flex items-center gap-2">
                <Check className="h-4 w-4 text-aqua" />
                Coordinación incluida
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-ink/10 bg-paper">
        <div className="page-shell grid gap-10 py-14 lg:grid-cols-[1fr_0.9fr]">
          <div>
            <h2 className="font-display text-3xl leading-tight">
              Sobre esta opción
            </h2>
            <p className="mt-4 text-base leading-7 text-muted">
              {item.description}
            </p>
            <p className="mt-6 text-sm text-muted">{item.tags.join(" · ")}</p>
            {item.eventTypes.length ? (
              <div className="mt-8">
                <p className="text-sm text-muted">Ideal para</p>
                <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                  {item.eventTypes.map((event) => (
                    <Link
                      key={event}
                      href={`/cotizador?type=${event}`}
                      className="underline decoration-ink/20 underline-offset-4 hover:decoration-ink"
                    >
                      {event === "xv"
                        ? "XV Años"
                        : event === "corporativo"
                          ? "Corporativo"
                          : event.charAt(0).toUpperCase() + event.slice(1)}
                    </Link>
                  ))}
                </p>
              </div>
            ) : null}
          </div>

          <div className="card p-6">
            <h3 className="font-display text-2xl">
              {item.kind === "staff" ? "Perfil profesional" : "Qué incluye"}
            </h3>
            {item.kind === "staff" ? (
              <div className="mt-4 space-y-3 text-sm text-muted">
                <p>
                  <span className="text-ink">Rol:</span> {item.role}
                </p>
                <p>
                  <span className="text-ink">Experiencia:</span>{" "}
                  {item.experience}
                </p>
                <p>
                  <span className="text-ink">Idiomas:</span>{" "}
                  {item.languages?.join(", ")}
                </p>
                <p>
                  <span className="text-ink">Habilidades:</span>{" "}
                  {item.skills?.join(", ")}
                </p>
              </div>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {(item.includes ?? [
                  "Montaje y coordinación",
                  "Personal profesional",
                  "Equipo de calidad",
                  "Soporte durante el evento",
                ]).map((include) => (
                  <li
                    key={include}
                    className="flex items-start gap-2 text-sm leading-6 text-muted"
                  >
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-aqua" />
                    {include}
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-6 rounded-lg bg-cream p-4">
              <p className="text-sm text-muted">Precio</p>
              <p className="mt-1 font-display text-3xl leading-tight">
                {formatCurrency(item.price)}
                <span className="ml-1 font-sans text-xs text-muted">
                  {item.unitLabel}
                </span>
              </p>
              <p className="mt-1 text-xs text-muted">
                + IVA 16 %. Anticipo del 50 % para reservar.
              </p>
            </div>
          </div>
        </div>
      </section>

      {related.length ? (
        <section className="section-space">
          <div className="page-shell">
            <div className="flex items-end justify-between gap-4">
              <h2 className="font-display text-3xl leading-tight">
                Otras opciones
              </h2>
              <Link
                href="/cotizador"
                className="hidden items-center gap-1 text-sm font-medium underline decoration-ink/20 underline-offset-4 hover:decoration-ink sm:flex"
              >
                Cotizar evento
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((relatedItem) => (
                <CatalogCard key={relatedItem.sku} item={relatedItem} compact />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}

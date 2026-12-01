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
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import { getRelatedItems } from "@/data/catalog";
import { getCatalogItems } from "@/lib/odoo/repository";
import { formatCurrency, itemHref } from "@/lib/utils";
import { Badge } from "@/components/ui/section-heading";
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
      <div className="border-b border-ink/10 bg-white/50">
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
            <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] border-4 border-white shadow-xl">
              <Image
                src={item.image}
                alt={item.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 55vw"
                className="object-cover"
              />
              <div className="absolute left-4 top-4 flex gap-2">
                <Badge tone="coral">{kindLabel}</Badge>
                {item.featured ? (
                  <Badge tone="lemon">
                    <Sparkles className="h-3 w-3" />
                    Favorito
                  </Badge>
                ) : null}
              </div>
            </div>

            {item.gallery?.length ? (
              <div className="mt-3 grid grid-cols-3 gap-3">
                {item.gallery.slice(0, 3).map((image) => (
                  <div
                    key={image}
                    className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-ink/10 bg-ink/5"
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
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-magenta">
              {item.category}
            </p>
            <h1 className="display-title mt-2">{item.name}</h1>
            <p className="body-copy mt-4">{item.shortDescription}</p>

            <div className="mt-4 flex flex-wrap items-center gap-3 text-xs font-semibold text-ink/60">
              {item.rating ? (
                <span className="inline-flex items-center gap-1">
                  <Star className="h-4 w-4 fill-tangerine text-tangerine" />
                  {item.rating.toFixed(1)} ({item.reviews} reseñas)
                </span>
              ) : null}
              {item.duration ? (
                <span className="inline-flex items-center gap-1">
                  <Clock3 className="h-3.5 w-3.5" />
                  {item.duration}
                </span>
              ) : null}
              {item.minGuests ? (
                <span className="inline-flex items-center gap-1">
                  <Users className="h-3.5 w-3.5" />
                  Desde {item.minGuests} invitados
                </span>
              ) : null}
            </div>

            <div className="mt-6">
              <ItemPurchasePanel item={item} />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 text-[11px] font-semibold text-ink/60">
              <span className="flex items-center gap-2 rounded-xl bg-white/70 px-3 py-2">
                <ShieldCheck className="h-4 w-4 text-aqua" />
                Pago seguro con Stripe
              </span>
              <span className="flex items-center gap-2 rounded-xl bg-white/70 px-3 py-2">
                <MapPin className="h-4 w-4 text-coral" />
                Cobertura CDMX y EDOMEX
              </span>
              <span className="flex items-center gap-2 rounded-xl bg-white/70 px-3 py-2">
                <CalendarDays className="h-4 w-4 text-tangerine" />
                Sujeto a disponibilidad
              </span>
              <span className="flex items-center gap-2 rounded-xl bg-white/70 px-3 py-2">
                <Check className="h-4 w-4 text-aqua" />
                Coordinación incluida
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-ink/10 bg-white/55">
        <div className="page-shell grid gap-10 py-14 lg:grid-cols-[1fr_0.9fr]">
          <div>
            <h2 className="font-display text-3xl font-semibold tracking-[-0.04em]">
              Sobre esta experiencia
            </h2>
            <p className="mt-4 text-sm leading-7 text-muted sm:text-base">
              {item.description}
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {item.tags.map((tag) => (
                <Badge key={tag}>{tag}</Badge>
              ))}
            </div>
            {item.eventTypes.length ? (
              <div className="mt-8">
                <p className="label">Ideal para</p>
                <div className="flex flex-wrap gap-2">
                  {item.eventTypes.map((event) => (
                    <Link
                      key={event}
                      href={`/cotizador?type=${event}`}
                      className="rounded-full border border-ink/10 bg-white px-3 py-1.5 text-xs font-semibold text-ink/65 transition hover:border-coral hover:text-coral"
                    >
                      {event === "xv"
                        ? "XV Años"
                        : event === "corporativo"
                          ? "Corporativo"
                          : event.charAt(0).toUpperCase() + event.slice(1)}
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <div className="card p-6">
            <h3 className="font-display text-2xl font-semibold">
              {item.kind === "staff" ? "Perfil profesional" : "Qué incluye"}
            </h3>
            {item.kind === "staff" ? (
              <div className="mt-4 space-y-3 text-sm text-ink/70">
                <p>
                  <strong className="text-ink">Rol:</strong> {item.role}
                </p>
                <p>
                  <strong className="text-ink">Experiencia:</strong>{" "}
                  {item.experience}
                </p>
                <p>
                  <strong className="text-ink">Idiomas:</strong>{" "}
                  {item.languages?.join(", ")}
                </p>
                <div className="flex flex-wrap gap-2 pt-2">
                  {item.skills?.map((skill) => (
                    <Badge key={skill} tone="aqua">
                      {skill}
                    </Badge>
                  ))}
                </div>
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
                    className="flex items-start gap-2 text-sm leading-6 text-ink/70"
                  >
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-aqua/10 text-aqua">
                      <Check className="h-3 w-3" />
                    </span>
                    {include}
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-6 rounded-2xl bg-cream p-4">
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-muted">
                Precio
              </p>
              <p className="mt-1 font-display text-3xl font-semibold">
                {formatCurrency(item.price)}
                <span className="ml-1 font-sans text-xs font-semibold text-muted">
                  {item.unitLabel}
                </span>
              </p>
              <p className="mt-1 text-[11px] text-muted">
                + IVA 16%. Anticipo del 50% para reservar.
              </p>
            </div>
          </div>
        </div>
      </section>

      {related.length ? (
        <section className="section-space">
          <div className="page-shell">
            <div className="flex items-end justify-between gap-4">
              <h2 className="font-display text-3xl font-semibold tracking-[-0.04em]">
                También te puede gustar
              </h2>
              <Link
                href="/cotizador"
                className="hidden items-center gap-1 text-sm font-bold text-coral sm:flex"
              >
                Cotizar mi evento
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((relatedItem) => (
                <CatalogCard key={relatedItem.sku} item={relatedItem} compact />
              ))}
            </div>
            <div className="mt-6 sm:hidden">
              <Link href={itemHref(item)} className="btn-secondary w-full">
                Volver al detalle
              </Link>
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}

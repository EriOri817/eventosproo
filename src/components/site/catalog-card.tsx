import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Check, Clock3, Star } from "lucide-react";
import type { CatalogItem } from "@/types";
import { formatCurrency, itemHref } from "@/lib/utils";
import { AddToCartButton } from "@/components/cart/add-to-cart-button";
import { Badge } from "@/components/ui/section-heading";

const kindLabels: Record<CatalogItem["kind"], string> = {
  package: "Paquete",
  product: "Producto",
  service: "Servicio",
  staff: "Personal",
};

export function CatalogCard({
  item,
  compact = false,
}: {
  item: CatalogItem;
  compact?: boolean;
}) {
  return (
    <article className="card-hover group flex h-full flex-col overflow-hidden">
      <div className="relative aspect-[4/3] overflow-hidden bg-ink/5">
        <Link
          href={itemHref(item)}
          aria-label={`Ver ${item.name}`}
          className="absolute inset-0"
        >
          <Image
            src={item.image}
            alt={item.name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-transparent" />
        </Link>
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-cream/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.13em] text-ink backdrop-blur">
            {kindLabels[item.kind]}
          </span>
          {item.compareAt ? (
            <span className="rounded-full bg-coral px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.13em] text-white">
              Ahorra {formatCurrency(item.compareAt - item.price)}
            </span>
          ) : null}
        </div>
        {item.rating ? (
          <div className="absolute bottom-3 right-3 flex items-center gap-1 rounded-full bg-ink/70 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur">
            <Star className="h-3 w-3 fill-lemon text-lemon" />
            {item.rating.toFixed(1)}
            <span className="font-medium text-white/60">({item.reviews})</span>
          </div>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            {item.role ? (
              <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-magenta">
                {item.role}
              </p>
            ) : (
              <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-magenta">
                {item.category}
              </p>
            )}
            <h3 className="mt-1 font-display text-xl font-semibold leading-6 tracking-[-0.03em]">
              <Link href={itemHref(item)} className="hover:text-magenta">
                {item.name}
              </Link>
            </h3>
          </div>
          <Link
            href={itemHref(item)}
            aria-label={`Ver detalle de ${item.name}`}
            className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-full border border-ink/10 bg-cream text-ink/60 transition group-hover:border-ink/30 group-hover:text-ink"
          >
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted">
          {item.shortDescription}
        </p>

        {!compact && item.includes?.length ? (
          <ul className="mt-4 space-y-1.5">
            {item.includes.slice(0, 3).map((include) => (
              <li
                key={include}
                className="flex items-start gap-1.5 text-[12px] leading-5 text-ink/65"
              >
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-aqua" />
                {include}
              </li>
            ))}
          </ul>
        ) : null}

        {item.kind === "staff" && item.experience ? (
          <div className="mt-4 flex flex-wrap gap-1.5">
            <Badge tone="lemon">
              <Clock3 className="h-3 w-3" />
              {item.experience}
            </Badge>
            {item.languages?.slice(0, 2).map((language) => (
              <Badge key={language}>{language}</Badge>
            ))}
          </div>
        ) : null}

        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <div>
            <p className="font-display text-2xl font-semibold tracking-[-0.04em]">
              {formatCurrency(item.price)}
            </p>
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">
              {item.unitLabel}
            </p>
          </div>
          <AddToCartButton item={item} label="Agregar" className="btn-small" />
        </div>
      </div>
    </article>
  );
}

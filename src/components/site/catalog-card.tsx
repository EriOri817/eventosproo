import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { CatalogItem } from "@/types";
import { formatCurrency, itemHref } from "@/lib/utils";
import { AddToCartButton } from "@/components/cart/add-to-cart-button";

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
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-ink/10 bg-paper transition duration-300 hover:-translate-y-0.5 hover:border-ink/25">
      <Link
        href={itemHref(item)}
        aria-label={`Ver ${item.name}`}
        className="relative block aspect-[4/3] overflow-hidden bg-ink/5"
      >
        <Image
          src={item.image}
          alt={item.name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition duration-500 group-hover:scale-[1.03]"
        />
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-muted">
              {kindLabels[item.kind]} · {item.category}
            </p>
            <h3 className="mt-1 font-display text-[26px] leading-7 tracking-[-0.02em]">
              <Link href={itemHref(item)}>{item.name}</Link>
            </h3>
          </div>
          <Link
            href={itemHref(item)}
            aria-label={`Ver detalle de ${item.name}`}
            className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-md border border-ink/10 text-muted transition group-hover:border-ink/30 group-hover:text-ink"
          >
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted">
          {item.shortDescription}
        </p>

        {!compact && item.role ? (
          <p className="mt-3 text-sm text-muted">
            {item.experience} de experiencia
            {item.languages?.length ? ` · ${item.languages.join(", ")}` : ""}
          </p>
        ) : null}

        <div className="mt-auto flex items-end justify-between gap-3 pt-6">
          <div>
            <p className="font-display text-2xl leading-6">
              {formatCurrency(item.price)}
            </p>
            <p className="mt-1 text-xs text-muted">
              {item.unitLabel}
              {item.compareAt ? (
                <span className="ml-2 line-through">
                  {formatCurrency(item.compareAt)}
                </span>
              ) : null}
            </p>
          </div>
          <AddToCartButton
            item={item}
            label={item.kind === "staff" ? "Contratar" : "Agregar"}
            className="btn-secondary btn-small"
          />
        </div>
      </div>
    </article>
  );
}

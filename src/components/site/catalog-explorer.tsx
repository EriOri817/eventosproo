"use client";

import { useMemo, useState } from "react";
import { Filter, Search, SlidersHorizontal, X } from "lucide-react";
import type { CatalogItem } from "@/types";
import { CatalogCard } from "@/components/site/catalog-card";
import { cn } from "@/lib/utils";

export function CatalogExplorer({
  items,
  eventTypeOptions,
  initialEventType,
}: {
  items: CatalogItem[];
  eventTypeOptions: { id: string; name: string }[];
  initialEventType?: string;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Todos");
  const [eventType, setEventType] = useState(initialEventType ?? "todos");
  const [sort, setSort] = useState("featured");
  const [showFilters, setShowFilters] = useState(false);

  const categories = useMemo(
    () => ["Todos", ...Array.from(new Set(items.map((item) => item.category)))],
    [items],
  );

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const result = items.filter((item) => {
      const matchesQuery =
        !normalized ||
        `${item.name} ${item.shortDescription} ${item.tags.join(" ")} ${item.category}`
          .toLowerCase()
          .includes(normalized);
      const matchesCategory = category === "Todos" || item.category === category;
      const matchesEvent =
        eventType === "todos" || item.eventTypes.includes(eventType);
      return matchesQuery && matchesCategory && matchesEvent;
    });

    return result.sort((a, b) => {
      if (sort === "price-asc") return a.price - b.price;
      if (sort === "price-desc") return b.price - a.price;
      if (sort === "rating") return (b.rating ?? 0) - (a.rating ?? 0);
      return Number(Boolean(b.featured)) - Number(Boolean(a.featured));
    });
  }, [items, query, category, eventType, sort]);

  const hasFilters = category !== "Todos" || eventType !== "todos" || query;

  return (
    <div>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Busca por nombre, categoría o estilo..."
            className="input pl-11"
            aria-label="Buscar en el catálogo"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowFilters((value) => !value)}
            className="btn-secondary btn-small lg:hidden"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filtros
          </button>
          <select
            value={eventType}
            onChange={(event) => setEventType(event.target.value)}
            className="input h-[42px] w-auto min-w-40 py-2 text-xs font-semibold"
            aria-label="Filtrar por tipo de evento"
          >
            <option value="todos">Todos los eventos</option>
            {eventTypeOptions.map((event) => (
              <option key={event.id} value={event.id}>
                {event.name}
              </option>
            ))}
          </select>
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value)}
            className="input h-[42px] w-auto min-w-40 py-2 text-xs font-semibold"
            aria-label="Ordenar"
          >
            <option value="featured">Recomendados</option>
            <option value="price-asc">Menor precio</option>
            <option value="price-desc">Mayor precio</option>
            <option value="rating">Mejor calificados</option>
          </select>
        </div>
      </div>

      <div
        className={cn(
          "mt-4 flex flex-wrap gap-2",
          !showFilters && "hidden lg:flex",
        )}
      >
        {categories.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setCategory(option)}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-xs font-bold transition",
              category === option
                ? "border-ink bg-ink text-cream"
                : "border-ink/10 bg-white/70 text-ink/60 hover:border-ink/30 hover:text-ink",
            )}
          >
            {option}
          </button>
        ))}
        {hasFilters ? (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("Todos");
              setEventType("todos");
            }}
            className="inline-flex items-center gap-1 rounded-full border border-coral/20 bg-coral/5 px-3.5 py-1.5 text-xs font-bold text-coral"
          >
            <X className="h-3 w-3" />
            Limpiar
          </button>
        ) : null}
      </div>

      <div className="mt-6 flex items-center justify-between text-xs font-semibold text-muted">
        <p className="inline-flex items-center gap-2">
          <Filter className="h-3.5 w-3.5" />
          {filtered.length} opciones disponibles
        </p>
        <p className="hidden sm:block">Precios en MXN + IVA</p>
      </div>

      {filtered.length ? (
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <CatalogCard key={item.sku} item={item} />
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-3xl border border-dashed border-ink/20 bg-white/60 p-12 text-center">
          <p className="font-display text-2xl font-semibold">
            No encontramos coincidencias
          </p>
          <p className="mt-2 text-sm text-muted">
            Prueba con otra palabra o limpia los filtros.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("Todos");
              setEventType("todos");
            }}
            className="btn-secondary mt-5"
          >
            Ver todo
          </button>
        </div>
      )}
    </div>
  );
}

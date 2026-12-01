"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Users,
} from "lucide-react";
import { useCart } from "@/lib/cart-store";
import { eventTypes } from "@/data/catalog";
import { useCartReady } from "@/components/providers";
import {
  calculateTotals,
  formatCurrency,
  lineTotal,
  todayISO,
} from "@/lib/utils";

export function CartView() {
  const ready = useCartReady();
  const items = useCart((state) => state.items);
  const event = useCart((state) => state.event);
  const setEvent = useCart((state) => state.setEvent);
  const removeItem = useCart((state) => state.removeItem);
  const updateQuantity = useCart((state) => state.updateQuantity);
  const updateHours = useCart((state) => state.updateHours);

  if (!ready) {
    return (
      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="h-64 animate-pulse rounded-3xl bg-ink/5" />
        <div className="h-64 animate-pulse rounded-3xl bg-ink/5" />
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="mx-auto max-w-xl rounded-[2rem] border border-ink/10 bg-white p-10 text-center shadow-lg">
        <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-lemon/35 text-ink">
          <ShoppingBag className="h-9 w-9" strokeWidth={1.5} />
        </span>
        <h2 className="mt-6 font-display text-3xl font-semibold">
          Tu carrito está vacío
        </h2>
        <p className="mt-3 text-sm leading-7 text-muted">
          Explora paquetes, productos, servicios y personal. Todo se puede
          combinar.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/paquetes" className="btn-primary">
            Ver paquetes
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/cotizador" className="btn-secondary">
            Cotizador
          </Link>
        </div>
      </div>
    );
  }

  const subtotal = items.reduce((sum, item) => sum + lineTotal(item), 0);
  const totals = calculateTotals(subtotal);

  return (
    <div className="grid gap-8 lg:grid-cols-[1.25fr_0.75fr] lg:items-start">
      <div className="space-y-5">
        <div className="card p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="eyebrow">Paso 1</p>
              <h2 className="mt-1 font-display text-2xl font-semibold">
                Datos del evento
              </h2>
            </div>
            <span className="grid h-10 w-10 place-items-center rounded-full bg-coral/10 text-coral">
              <CalendarDays className="h-5 w-5" />
            </span>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label>
              <span className="label">Tipo de evento</span>
              <select
                className="input"
                value={event.type}
                onChange={(e) => setEvent({ type: e.target.value })}
              >
                {eventTypes.map((type) => (
                  <option key={type.id} value={type.id}>
                    {type.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span className="label">Fecha</span>
              <input
                className="input"
                type="date"
                min={todayISO()}
                value={event.date}
                onChange={(e) => setEvent({ date: e.target.value })}
              />
            </label>
            <label>
              <span className="label">Invitados</span>
              <input
                className="input"
                type="number"
                min={10}
                max={1000}
                value={event.guests}
                onChange={(e) => setEvent({ guests: Number(e.target.value) })}
              />
            </label>
            <label>
              <span className="label">Ciudad</span>
              <input
                className="input"
                value={event.city}
                onChange={(e) => setEvent({ city: e.target.value })}
              />
            </label>
            <label className="sm:col-span-2">
              <span className="label">Sede o lugar</span>
              <input
                className="input"
                placeholder="Jardín, salón, terraza..."
                value={event.venue}
                onChange={(e) => setEvent({ venue: e.target.value })}
              />
            </label>
          </div>
        </div>

        <div className="card p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="eyebrow">Paso 2</p>
              <h2 className="mt-1 font-display text-2xl font-semibold">
                Tu selección
              </h2>
            </div>
            <Link
              href="/paquetes"
              className="text-xs font-bold text-coral hover:underline"
            >
              + Agregar más
            </Link>
          </div>

          <div className="mt-5 divide-y divide-ink/10">
            {items.map((item) => (
              <div key={item.sku} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-ink/5 sm:h-24 sm:w-24">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-magenta">
                        {item.kind === "staff" ? "Personal" : item.kind}
                      </p>
                      <Link
                        href={`/catalogo/${item.slug}`}
                        className="mt-0.5 block text-sm font-bold leading-5 text-ink hover:text-magenta"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-0.5 text-xs text-muted">
                        {formatCurrency(item.unitPrice)}{" "}
                        {item.unit === "persona"
                          ? "por persona"
                          : item.unit === "pieza"
                            ? "por pieza"
                            : item.unit === "hora"
                              ? "por hora"
                              : "por evento"}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.sku)}
                      className="text-muted transition hover:text-red-600"
                      aria-label={`Quitar ${item.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1 rounded-full border border-ink/10 bg-cream px-1 py-0.5">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.sku, item.quantity - 1)
                          }
                          className="grid h-6 w-6 place-items-center rounded-full hover:bg-white"
                          aria-label="Disminuir"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="min-w-6 text-center text-xs font-bold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.sku, item.quantity + 1)
                          }
                          className="grid h-6 w-6 place-items-center rounded-full hover:bg-white"
                          aria-label="Aumentar"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      {item.kind === "staff" ? (
                        <select
                          value={item.hours ?? 4}
                          onChange={(e) =>
                            updateHours(item.sku, Number(e.target.value))
                          }
                          className="rounded-full border border-ink/10 bg-white px-2.5 py-1 text-xs font-semibold"
                          aria-label="Horas de servicio"
                        >
                          {[2, 3, 4, 5, 6, 8, 10, 12].map((hours) => (
                            <option key={hours} value={hours}>
                              {hours} h
                            </option>
                          ))}
                        </select>
                      ) : null}
                    </div>
                    <p className="text-sm font-bold">{formatCurrency(lineTotal(item))}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <aside className="lg:sticky lg:top-28">
        <div className="rounded-[2rem] border border-ink/10 bg-ink p-6 text-cream shadow-xl">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-lemon">
            Resumen del pedido
          </p>
          <div className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between text-cream/65">
              <span>Subtotal</span>
              <span>{formatCurrency(totals.subtotal)}</span>
            </div>
            <div className="flex justify-between text-cream/65">
              <span>IVA 16%</span>
              <span>{formatCurrency(totals.tax)}</span>
            </div>
            <div className="flex justify-between border-t border-cream/10 pt-3 text-lg font-bold">
              <span>Total</span>
              <span>{formatCurrency(totals.total)}</span>
            </div>
            <div className="flex justify-between rounded-xl bg-lemon/15 px-3 py-2 text-xs font-semibold text-lemon">
              <span>Anticipo 50%</span>
              <span>{formatCurrency(totals.deposit)}</span>
            </div>
          </div>

          <div className="mt-5 space-y-2 text-xs text-cream/50">
            <p className="flex items-center gap-2">
              <Users className="h-3.5 w-3.5 text-coral" />
              {event.guests} invitados
            </p>
            <p className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 text-coral" />
              {event.venue || "Sede por definir"}
            </p>
            <p className="flex items-center gap-2">
              <CalendarDays className="h-3.5 w-3.5 text-coral" />
              {event.date || "Fecha por definir"}
            </p>
          </div>

          <Link href="/checkout" className="btn-coral mt-6 w-full">
            Continuar al pago
            <ArrowRight className="h-4 w-4" />
          </Link>
          <p className="mt-3 text-center text-[10px] leading-4 text-cream/35">
            Pago seguro con Stripe. No guardamos datos de tarjeta.
          </p>
        </div>
      </aside>
    </div>
  );
}

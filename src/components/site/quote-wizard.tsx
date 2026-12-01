"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CalendarDays,
  Check,
  MessageCircle,
  Sparkles,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import type { CatalogItem, EventType } from "@/types";
import { siteConfig } from "@/config/site";
import { useCart } from "@/lib/cart-store";
import { useUiStore } from "@/lib/ui-store";
import {
  calculateTotals,
  formatCurrency,
  lineTotal,
  todayISO,
} from "@/lib/utils";

export function QuoteWizard({
  packages,
  extras,
  eventTypes,
  initial,
}: {
  packages: CatalogItem[];
  extras: CatalogItem[];
  eventTypes: EventType[];
  initial: { type?: string; date?: string; guests?: number };
}) {
  const router = useRouter();
  const setEvent = useCart((state) => state.setEvent);
  const addItem = useCart((state) => state.addItem);
  const openCart = useUiStore((state) => state.openCart);

  const [eventType, setEventType] = useState(initial.type ?? "boda");
  const [date, setDate] = useState(initial.date ?? "");
  const [guests, setGuests] = useState(initial.guests ?? 100);
  const [startTime, setStartTime] = useState("18:00");
  const [city, setCity] = useState("Ciudad de México");
  const [venue, setVenue] = useState("");
  const [packageSku, setPackageSku] = useState(packages[0]?.sku ?? "");
  const [selectedExtras, setSelectedExtras] = useState<string[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const selectedPackage = packages.find((item) => item.sku === packageSku);
  const extrasItems = extras.filter((item) => selectedExtras.includes(item.sku));

  const subtotal = useMemo(() => {
    const packageTotal = selectedPackage?.price ?? 0;
    const extrasTotal = extrasItems.reduce((sum, item) => {
      const quantity = item.unit === "persona" ? guests : 1;
      return (
        sum +
        lineTotal({
          unitPrice: item.price,
          quantity,
          kind: item.kind,
        })
      );
    }, 0);
    return packageTotal + extrasTotal;
  }, [selectedPackage, extrasItems, guests]);

  const totals = calculateTotals(subtotal);

  function toggleExtra(sku: string) {
    setSelectedExtras((current) =>
      current.includes(sku)
        ? current.filter((item) => item !== sku)
        : [...current, sku],
    );
  }

  function addToCart() {
    if (!selectedPackage) {
      toast.error("Selecciona un paquete para continuar.");
      return;
    }
    const event = {
      type: eventType,
      date,
      startTime,
      endTime: "23:00",
      guests,
      city,
      venue,
      notes,
    };
    setEvent(event);
    addItem({
      sku: selectedPackage.sku,
      name: selectedPackage.name,
      kind: selectedPackage.kind,
      unitPrice: selectedPackage.price,
      unit: selectedPackage.unit,
      image: selectedPackage.image,
      slug: selectedPackage.slug,
    });
    for (const item of extrasItems) {
      addItem(
        {
          sku: item.sku,
          name: item.name,
          kind: item.kind,
          unitPrice: item.price,
          unit: item.unit,
          image: item.image,
          slug: item.slug,
        },
        item.unit === "persona" ? guests : 1,
      );
    }
    toast.success("Tu cotización se agregó al carrito.");
    openCart();
    router.push("/carrito");
  }

  async function submitQuote(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name || !email || !phone) {
      toast.error("Completa tu nombre, correo y teléfono.");
      return;
    }
    setSending(true);
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          eventType,
          eventDate: date,
          guests,
          budget: totals.total,
          message: `${notes || "Quiero cotizar un evento."}${
            selectedPackage ? ` Paquete de interés: ${selectedPackage.name}.` : ""
          }`,
          source: "Cotizador web",
        }),
      });
      const payload = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(payload.error || "No se pudo enviar.");
      setSent(true);
      toast.success("¡Cotización enviada! Te contactamos pronto.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "No se pudo enviar la cotización.",
      );
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <div className="mx-auto max-w-2xl rounded-[2rem] border border-aqua/20 bg-white p-8 text-center shadow-xl sm:p-12">
        <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-aqua/10 text-aqua">
          <Check className="h-10 w-10" />
        </span>
        <h2 className="mt-6 font-display text-3xl font-semibold">
          Tu idea ya está en buenas manos.
        </h2>
        <p className="mt-3 text-sm leading-7 text-muted">
          Recibimos tu solicitud para un evento de {eventType} con {guests}{" "}
          invitados. Un asesor te contactará por correo o WhatsApp.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <a
            href={`https://wa.me/${siteConfig.whatsapp}?text=${encodeURIComponent(
              `Hola, acabo de enviar una cotización para ${eventType} (${guests} invitados).`,
            )}`}
            target="_blank"
            rel="noreferrer"
            className="btn-primary"
          >
            <MessageCircle className="h-4 w-4" />
            Hablar por WhatsApp
          </a>
          <button
            type="button"
            onClick={() => setSent(false)}
            className="btn-secondary"
          >
            Hacer otra cotización
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
      <div className="space-y-6">
        <div className="card p-5 sm:p-6">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-magenta">
            <span className="grid h-6 w-6 place-items-center rounded-full bg-coral/10 text-coral">
              1
            </span>
            Cuéntanos de tu evento
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label>
              <span className="label">Tipo de evento</span>
              <select
                className="input"
                value={eventType}
                onChange={(event) => setEventType(event.target.value)}
              >
                {eventTypes.map((event) => (
                  <option key={event.id} value={event.id}>
                    {event.name}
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
                value={date}
                onChange={(event) => setDate(event.target.value)}
                required
              />
            </label>
            <label>
              <span className="label">Invitados</span>
              <input
                className="input"
                type="number"
                min={10}
                max={1000}
                value={guests}
                onChange={(event) => setGuests(Number(event.target.value))}
              />
            </label>
            <label>
              <span className="label">Hora de inicio</span>
              <input
                className="input"
                type="time"
                value={startTime}
                onChange={(event) => setStartTime(event.target.value)}
              />
            </label>
            <label>
              <span className="label">Ciudad</span>
              <input
                className="input"
                value={city}
                onChange={(event) => setCity(event.target.value)}
              />
            </label>
            <label>
              <span className="label">Sede o lugar</span>
              <input
                className="input"
                placeholder="Jardín, salón, terraza..."
                value={venue}
                onChange={(event) => setVenue(event.target.value)}
              />
            </label>
          </div>
        </div>

        <div className="card p-5 sm:p-6">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-magenta">
            <span className="grid h-6 w-6 place-items-center rounded-full bg-coral/10 text-coral">
              2
            </span>
            Elige tu punto de partida
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {packages.map((item) => {
              const active = packageSku === item.sku;
              return (
                <button
                  key={item.sku}
                  type="button"
                  onClick={() => setPackageSku(item.sku)}
                  className={`group relative overflow-hidden rounded-2xl border p-3 text-left transition ${
                    active
                      ? "border-ink bg-ink text-cream shadow-lg"
                      : "border-ink/10 bg-white hover:border-ink/30"
                  }`}
                >
                  <div className="flex gap-3">
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold">{item.name}</p>
                      <p
                        className={`mt-0.5 line-clamp-2 text-[11px] leading-4 ${
                          active ? "text-cream/60" : "text-muted"
                        }`}
                      >
                        {item.shortDescription}
                      </p>
                      <p className="mt-1 text-xs font-bold">
                        {formatCurrency(item.price)}
                      </p>
                    </div>
                  </div>
                  {active ? (
                    <span className="absolute right-2 top-2 grid h-5 w-5 place-items-center rounded-full bg-lemon text-ink">
                      <Check className="h-3 w-3" />
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>

        <div className="card p-5 sm:p-6">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-magenta">
            <span className="grid h-6 w-6 place-items-center rounded-full bg-coral/10 text-coral">
              3
            </span>
            Súmale magia
          </div>
          <p className="mt-2 text-xs text-muted">
            Selecciona extras. Los precios por persona se calculan con tus{" "}
            {guests} invitados.
          </p>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {extras.map((item) => {
              const active = selectedExtras.includes(item.sku);
              return (
                <button
                  key={item.sku}
                  type="button"
                  onClick={() => toggleExtra(item.sku)}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left text-xs transition ${
                    active
                      ? "border-aqua bg-aqua/10"
                      : "border-ink/10 bg-white hover:border-aqua/50"
                  }`}
                >
                  <span>
                    <span className="block font-bold text-ink">{item.name}</span>
                    <span className="text-[10px] text-muted">
                      {formatCurrency(item.price)} {item.unitLabel}
                    </span>
                  </span>
                  <span
                    className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border ${
                      active
                        ? "border-aqua bg-aqua text-white"
                        : "border-ink/15 text-transparent"
                    }`}
                  >
                    <Check className="h-3 w-3" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <form onSubmit={submitQuote} className="card p-5 sm:p-6">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-magenta">
            <span className="grid h-6 w-6 place-items-center rounded-full bg-coral/10 text-coral">
              4
            </span>
            Recibe tu propuesta
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label>
              <span className="label">Nombre</span>
              <input
                className="input"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Tu nombre"
                required
              />
            </label>
            <label>
              <span className="label">Correo</span>
              <input
                className="input"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="tu@correo.com"
                required
              />
            </label>
            <label>
              <span className="label">WhatsApp / teléfono</span>
              <input
                className="input"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="55 1234 5678"
                required
              />
            </label>
            <label>
              <span className="label">Notas</span>
              <input
                className="input"
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="Colores, estilo, ideas..."
              />
            </label>
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <button type="submit" className="btn-primary" disabled={sending}>
              {sending ? "Enviando..." : "Enviar cotización"}
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={addToCart}
              className="btn-secondary"
            >
              Agregar al carrito
            </button>
          </div>
        </form>
      </div>

      <aside className="lg:sticky lg:top-28">
        <div className="rounded-[2rem] border border-ink/10 bg-ink p-6 text-cream shadow-xl">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-lemon">
            Tu resumen
          </p>
          <h2 className="mt-2 font-display text-2xl font-semibold">
            {selectedPackage?.name ?? "Selecciona un paquete"}
          </h2>
          <div className="mt-4 space-y-2 text-sm text-cream/70">
            <p className="flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-coral" />
              {date || "Fecha por definir"}
            </p>
            <p className="flex items-center gap-2">
              <Users className="h-4 w-4 text-coral" />
              {guests} invitados
            </p>
            <p className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-coral" />
              {selectedExtras.length} extras seleccionados
            </p>
          </div>

          <div className="mt-6 space-y-2 border-t border-cream/10 pt-4 text-sm">
            <div className="flex justify-between text-cream/65">
              <span>Paquete</span>
              <span>{formatCurrency(selectedPackage?.price ?? 0)}</span>
            </div>
            {extrasItems.map((item) => (
              <div key={item.sku} className="flex justify-between text-cream/65">
                <span className="max-w-[70%] truncate">{item.name}</span>
                <span>
                  {formatCurrency(
                    lineTotal({
                      unitPrice: item.price,
                      quantity: item.unit === "persona" ? guests : 1,
                      kind: item.kind,
                    }),
                  )}
                </span>
              </div>
            ))}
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

          <p className="mt-5 text-[11px] leading-5 text-cream/40">
            Cotización informativa. Los precios y la disponibilidad se confirman
            al reservar. El anticipo se paga en línea con Stripe.
          </p>
        </div>
      </aside>
    </div>
  );
}

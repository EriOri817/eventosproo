"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Check,
  CreditCard,
  LockKeyhole,
  ShieldCheck,
  WalletCards,
} from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/lib/cart-store";
import { useCartReady } from "@/components/providers";
import { calculateTotals, formatCurrency, lineTotal } from "@/lib/utils";

type CustomerState = {
  name: string;
  email: string;
  phone: string;
  company: string;
  rfc: string;
  address: string;
  city: string;
  state: string;
  zip: string;
};

export function CheckoutForm({
  initialCustomer,
}: {
  initialCustomer?: { name: string; email: string };
}) {
  const ready = useCartReady();
  const items = useCart((state) => state.items);
  const event = useCart((state) => state.event);
  const [customer, setCustomer] = useState<CustomerState>({
    name: initialCustomer?.name ?? "",
    email: initialCustomer?.email ?? "",
    phone: "",
    company: "",
    rfc: "",
    address: "",
    city: event.city,
    state: "CDMX",
    zip: "",
  });
  const [paymentOption, setPaymentOption] = useState<"deposit" | "full">(
    "deposit",
  );
  const [terms, setTerms] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!ready) {
    return <div className="h-96 animate-pulse rounded-3xl bg-ink/5" />;
  }

  if (!items.length) {
    return (
      <div className="card mx-auto max-w-xl p-10 text-center">
        <h2 className="font-display text-3xl font-semibold">
          No hay nada que pagar todavía
        </h2>
        <p className="mt-3 text-sm text-muted">
          Agrega un paquete o productos a tu carrito para continuar.
        </p>
        <Link href="/paquetes" className="btn-primary mt-6">
          Explorar paquetes
        </Link>
      </div>
    );
  }

  const subtotal = items.reduce((sum, item) => sum + lineTotal(item), 0);
  const totals = calculateTotals(subtotal);
  const amountToPay =
    paymentOption === "full" ? totals.total : totals.deposit;

  function updateCustomer(field: keyof CustomerState, value: string) {
    setCustomer((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(submitEvent: React.FormEvent<HTMLFormElement>) {
    submitEvent.preventDefault();
    if (!terms) {
      toast.error("Acepta los términos y el aviso de privacidad.");
      return;
    }
    if (!event.date) {
      toast.error("Selecciona la fecha del evento en el carrito.");
      return;
    }
    setLoading(true);
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: { ...customer, city: customer.city || event.city },
          event,
          items,
          paymentOption,
          notes: event.notes,
          clientOrderId: crypto.randomUUID(),
        }),
      });
      const payload = (await response.json()) as {
        url?: string;
        error?: string;
        ref?: string;
      };
      if (!response.ok || !payload.url) {
        throw new Error(payload.error || "No se pudo iniciar el pago.");
      }
      window.location.href = payload.url;
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "No se pudo iniciar el pago.",
      );
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
      <div className="space-y-5">
        <div className="card p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-ink text-xs font-bold text-cream">
              1
            </span>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-magenta">
                Contacto
              </p>
              <h2 className="font-display text-2xl font-semibold">
                ¿Con quién hablamos?
              </h2>
            </div>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label>
              <span className="label">Nombre completo *</span>
              <input
                className="input"
                value={customer.name}
                onChange={(e) => updateCustomer("name", e.target.value)}
                required
              />
            </label>
            <label>
              <span className="label">Correo *</span>
              <input
                className="input"
                type="email"
                value={customer.email}
                onChange={(e) => updateCustomer("email", e.target.value)}
                required
              />
            </label>
            <label>
              <span className="label">Teléfono *</span>
              <input
                className="input"
                value={customer.phone}
                onChange={(e) => updateCustomer("phone", e.target.value)}
                required
              />
            </label>
            <label>
              <span className="label">Empresa (opcional)</span>
              <input
                className="input"
                value={customer.company}
                onChange={(e) => updateCustomer("company", e.target.value)}
              />
            </label>
          </div>
        </div>

        <div className="card p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-ink text-xs font-bold text-cream">
              2
            </span>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-magenta">
                Facturación
              </p>
              <h2 className="font-display text-2xl font-semibold">
                Datos fiscales (opcional)
              </h2>
            </div>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label>
              <span className="label">RFC</span>
              <input
                className="input"
                value={customer.rfc}
                onChange={(e) => updateCustomer("rfc", e.target.value.toUpperCase())}
                placeholder="XAXX010101000"
              />
            </label>
            <label>
              <span className="label">Código postal</span>
              <input
                className="input"
                value={customer.zip}
                onChange={(e) => updateCustomer("zip", e.target.value)}
              />
            </label>
            <label className="sm:col-span-2">
              <span className="label">Dirección fiscal</span>
              <input
                className="input"
                value={customer.address}
                onChange={(e) => updateCustomer("address", e.target.value)}
              />
            </label>
            <label>
              <span className="label">Ciudad</span>
              <input
                className="input"
                value={customer.city}
                onChange={(e) => updateCustomer("city", e.target.value)}
              />
            </label>
            <label>
              <span className="label">Estado</span>
              <input
                className="input"
                value={customer.state}
                onChange={(e) => updateCustomer("state", e.target.value)}
              />
            </label>
          </div>
        </div>

        <div className="card p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-ink text-xs font-bold text-cream">
              3
            </span>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-magenta">
                Pago
              </p>
              <h2 className="font-display text-2xl font-semibold">
                Elige cómo pagar
              </h2>
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setPaymentOption("deposit")}
              className={`rounded-2xl border p-4 text-left transition ${
                paymentOption === "deposit"
                  ? "border-coral bg-coral/5 ring-2 ring-coral/20"
                  : "border-ink/10 bg-white hover:border-coral/40"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold">Anticipo 50%</span>
                <WalletCards className="h-5 w-5 text-coral" />
              </div>
              <p className="mt-2 font-display text-2xl font-semibold">
                {formatCurrency(totals.deposit)}
              </p>
              <p className="mt-1 text-[11px] leading-4 text-muted">
                Reserva tu fecha. El saldo se liquida antes del evento.
              </p>
            </button>
            <button
              type="button"
              onClick={() => setPaymentOption("full")}
              className={`rounded-2xl border p-4 text-left transition ${
                paymentOption === "full"
                  ? "border-aqua bg-aqua/5 ring-2 ring-aqua/20"
                  : "border-ink/10 bg-white hover:border-aqua/40"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold">Pago total</span>
                <CreditCard className="h-5 w-5 text-aqua" />
              </div>
              <p className="mt-2 font-display text-2xl font-semibold">
                {formatCurrency(totals.total)}
              </p>
              <p className="mt-1 text-[11px] leading-4 text-muted">
                Paga todo ahora y olvídate de pendientes.
              </p>
            </button>
          </div>

          <div className="mt-4 rounded-2xl bg-cream p-4 text-xs leading-5 text-muted">
            <p className="flex items-center gap-2 font-bold text-ink">
              <LockKeyhole className="h-4 w-4 text-aqua" />
              Pago seguro con Stripe
            </p>
            <p className="mt-1">
              Serás redirigido a Stripe para completar el pago. EventosPro no
              almacena datos de tarjeta.
            </p>
          </div>
        </div>

        <div className="card p-5 sm:p-6">
          <label className="flex cursor-pointer items-start gap-3 text-xs leading-5 text-muted">
            <input
              type="checkbox"
              checked={terms}
              onChange={(e) => setTerms(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-ink/20 accent-coral"
            />
            <span>
              Acepto los{" "}
              <Link href="/terminos" className="font-bold text-ink underline">
                términos
              </Link>{" "}
              y el{" "}
              <Link
                href="/aviso-de-privacidad"
                className="font-bold text-ink underline"
              >
                aviso de privacidad
              </Link>
              . Entiendo que la reserva queda sujeta a disponibilidad y
              confirmación.
            </span>
          </label>
        </div>
      </div>

      <aside className="lg:sticky lg:top-28">
        <div className="rounded-[2rem] border border-ink/10 bg-white p-6 shadow-xl">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-magenta">
            Tu pedido
          </p>
          <div className="mt-4 max-h-64 space-y-3 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={item.sku} className="flex gap-3">
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-ink/5">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="48px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold">{item.name}</p>
                  <p className="text-[10px] text-muted">
                    {item.quantity} × {formatCurrency(item.unitPrice)}
                    {item.kind === "staff" ? ` · ${item.hours ?? 4} h` : ""}
                  </p>
                </div>
                <p className="text-xs font-bold">{formatCurrency(lineTotal(item))}</p>
              </div>
            ))}
          </div>

          <div className="mt-5 space-y-2 border-t border-ink/10 pt-4 text-sm">
            <div className="flex justify-between text-muted">
              <span>Subtotal</span>
              <span>{formatCurrency(totals.subtotal)}</span>
            </div>
            <div className="flex justify-between text-muted">
              <span>IVA 16%</span>
              <span>{formatCurrency(totals.tax)}</span>
            </div>
            <div className="flex justify-between text-base font-bold">
              <span>Total</span>
              <span>{formatCurrency(totals.total)}</span>
            </div>
            <div className="flex justify-between rounded-xl bg-lemon/25 px-3 py-2 text-xs font-semibold">
              <span>Pagar ahora</span>
              <span>{formatCurrency(amountToPay)}</span>
            </div>
          </div>

          {!event.date ? (
            <p className="mt-4 rounded-xl bg-red-50 px-3 py-2 text-[11px] font-semibold text-red-700">
              Falta la fecha del evento.{" "}
              <Link href="/carrito" className="underline">
                Completar en el carrito
              </Link>
            </p>
          ) : null}

          <button
            type="submit"
            className="btn-primary mt-5 w-full"
            disabled={loading}
          >
            {loading ? "Preparando pago..." : "Pagar con Stripe"}
            <ArrowRight className="h-4 w-4" />
          </button>
          <div className="mt-4 flex items-center justify-center gap-4 text-[10px] font-semibold text-muted">
            <span className="flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5 text-aqua" />
              SSL
            </span>
            <span className="flex items-center gap-1">
              <Check className="h-3.5 w-3.5 text-aqua" />
              Stripe
            </span>
            <span className="flex items-center gap-1">
              <LockKeyhole className="h-3.5 w-3.5 text-aqua" />
              PCI
            </span>
          </div>
          <p className="mt-3 text-center text-[10px] text-muted">
            Evento: {event.date ? event.date : "por definir"} · {event.guests}{" "}
            invitados
          </p>
        </div>
      </aside>
    </form>
  );
}

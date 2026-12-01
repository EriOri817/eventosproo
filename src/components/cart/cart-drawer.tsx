"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import { useCart } from "@/lib/cart-store";
import { useUiStore } from "@/lib/ui-store";
import { calculateTotals, formatCurrency, lineTotal } from "@/lib/utils";

export function CartDrawer() {
  const open = useUiStore((state) => state.cartOpen);
  const closeCart = useUiStore((state) => state.closeCart);
  const items = useCart((state) => state.items);
  const removeItem = useCart((state) => state.removeItem);
  const updateQuantity = useCart((state) => state.updateQuantity);
  const updateHours = useCart((state) => state.updateHours);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeCart();
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, closeCart]);

  if (!open) return null;

  const subtotal = items.reduce((sum, item) => sum + lineTotal(item), 0);
  const totals = calculateTotals(subtotal);

  return (
    <div className="fixed inset-0 z-[80]">
      <button
        type="button"
        aria-label="Cerrar carrito"
        className="absolute inset-0 bg-ink/45 backdrop-blur-sm"
        onClick={closeCart}
      />
      <aside className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-cream shadow-2xl">
        <div className="flex items-center justify-between border-b border-ink/10 px-5 py-5">
          <div>
            <p className="eyebrow">Tu selección</p>
            <h2 className="mt-1 font-display text-2xl font-semibold">
              Carrito ({items.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            className="grid h-10 w-10 place-items-center rounded-full border border-ink/10 bg-white text-ink"
            aria-label="Cerrar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <span className="grid h-20 w-20 place-items-center rounded-full bg-lemon/35 text-ink">
              <ShoppingBag className="h-9 w-9" strokeWidth={1.5} />
            </span>
            <h3 className="mt-5 font-display text-2xl font-semibold">
              Tu carrito está listo para inspirarse
            </h3>
            <p className="mt-2 text-sm leading-6 text-muted">
              Empieza con un paquete o arma tu evento pieza por pieza.
            </p>
            <Link
              href="/paquetes"
              onClick={closeCart}
              className="btn-primary mt-6"
            >
              Ver paquetes
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
              {items.map((item) => (
                <div
                  key={item.sku}
                  className="flex gap-3 rounded-3xl border border-ink/10 bg-white p-3"
                >
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-ink/5">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-magenta">
                          {item.kind === "package"
                            ? "Paquete"
                            : item.kind === "staff"
                              ? "Personal"
                              : item.kind === "service"
                                ? "Servicio"
                                : "Producto"}
                        </p>
                        <p className="mt-0.5 line-clamp-2 text-sm font-bold leading-5 text-ink">
                          {item.name}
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
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1 rounded-full border border-ink/10 bg-cream px-1 py-0.5">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.sku, item.quantity - 1)
                          }
                          className="grid h-5 w-5 place-items-center rounded-full hover:bg-white"
                          aria-label="Disminuir cantidad"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="min-w-5 text-center text-xs font-bold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.sku, item.quantity + 1)
                          }
                          className="grid h-5 w-5 place-items-center rounded-full hover:bg-white"
                          aria-label="Aumentar cantidad"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <p className="text-sm font-bold">
                        {formatCurrency(lineTotal(item))}
                      </p>
                    </div>
                    {item.kind === "staff" ? (
                      <div className="mt-2 flex items-center gap-2 text-[11px] text-muted">
                        <span>Horas:</span>
                        <select
                          value={item.hours ?? 4}
                          onChange={(event) =>
                            updateHours(item.sku, Number(event.target.value))
                          }
                          className="rounded-lg border border-ink/10 bg-cream px-2 py-1 text-xs font-semibold text-ink"
                        >
                          {[2, 3, 4, 5, 6, 8, 10, 12].map((hours) => (
                            <option key={hours} value={hours}>
                              {hours} h
                            </option>
                          ))}
                        </select>
                      </div>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-ink/10 bg-white/70 px-5 py-5">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-muted">
                  <span>Subtotal</span>
                  <span>{formatCurrency(totals.subtotal)}</span>
                </div>
                <div className="flex justify-between text-muted">
                  <span>IVA 16%</span>
                  <span>{formatCurrency(totals.tax)}</span>
                </div>
                <div className="flex justify-between border-t border-ink/10 pt-2 text-base font-bold text-ink">
                  <span>Total</span>
                  <span>{formatCurrency(totals.total)}</span>
                </div>
                <div className="flex justify-between rounded-xl bg-lemon/25 px-3 py-2 text-xs font-semibold text-ink/75">
                  <span>Anticipo 50%</span>
                  <span>{formatCurrency(totals.deposit)}</span>
                </div>
              </div>
              <div className="mt-4 grid gap-2">
                <Link
                  href="/checkout"
                  onClick={closeCart}
                  className="btn-primary w-full"
                >
                  Ir al checkout
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/carrito"
                  onClick={closeCart}
                  className="btn-secondary w-full"
                >
                  Ver carrito completo
                </Link>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

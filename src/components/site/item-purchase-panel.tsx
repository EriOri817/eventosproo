"use client";

import { useState } from "react";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import type { CatalogItem } from "@/types";
import { useCart } from "@/lib/cart-store";
import { useUiStore } from "@/lib/ui-store";
import { formatCurrency } from "@/lib/utils";

export function ItemPurchasePanel({ item }: { item: CatalogItem }) {
  const [quantity, setQuantity] = useState(1);
  const [hours, setHours] = useState(4);
  const addItem = useCart((state) => state.addItem);
  const openCart = useUiStore((state) => state.openCart);

  const total =
    item.price * quantity * (item.kind === "staff" ? Math.max(1, hours) : 1);

  function handleAdd() {
    addItem(
      {
        sku: item.sku,
        name: item.name,
        kind: item.kind,
        unitPrice: item.price,
        unit: item.unit,
        image: item.image,
        slug: item.slug,
        hours: item.kind === "staff" ? hours : undefined,
      },
      quantity,
    );
    toast.success(`${item.name} agregado a tu carrito`);
    openCart();
  }

  return (
    <div className="rounded-3xl border border-ink/10 bg-white p-5 shadow-[0_16px_40px_rgba(36,16,47,0.06)]">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-display text-3xl font-semibold tracking-[-0.045em]">
            {formatCurrency(item.price)}
          </p>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
            {item.unitLabel}
          </p>
        </div>
        {item.compareAt ? (
          <p className="text-sm text-muted line-through">
            {formatCurrency(item.compareAt)}
          </p>
        ) : null}
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <span className="label">
            {item.kind === "staff" ? "Número de personas" : "Cantidad"}
          </span>
          <div className="flex items-center justify-between rounded-2xl border border-ink/15 bg-cream px-2 py-1.5">
            <button
              type="button"
              onClick={() => setQuantity((value) => Math.max(1, value - 1))}
              className="grid h-8 w-8 place-items-center rounded-full bg-white text-ink shadow-sm"
              aria-label="Disminuir"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="text-sm font-bold">{quantity}</span>
            <button
              type="button"
              onClick={() => setQuantity((value) => Math.min(999, value + 1))}
              className="grid h-8 w-8 place-items-center rounded-full bg-white text-ink shadow-sm"
              aria-label="Aumentar"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>

        {item.kind === "staff" ? (
          <div>
            <span className="label">Horas de servicio</span>
            <select
              value={hours}
              onChange={(event) => setHours(Number(event.target.value))}
              className="input h-[50px]"
            >
              {[2, 3, 4, 5, 6, 8, 10, 12].map((option) => (
                <option key={option} value={option}>
                  {option} horas
                </option>
              ))}
            </select>
          </div>
        ) : null}
      </div>

      <div className="mt-5 flex items-center justify-between rounded-2xl bg-lemon/25 px-4 py-3">
        <span className="text-xs font-bold uppercase tracking-[0.12em] text-ink/60">
          Total estimado
        </span>
        <span className="font-display text-2xl font-semibold">
          {formatCurrency(total)}
        </span>
      </div>

      <button
        type="button"
        onClick={handleAdd}
        className="btn-primary mt-4 w-full"
      >
        <ShoppingBag className="h-4 w-4" />
        {item.kind === "staff" ? "Contratar personal" : "Agregar al carrito"}
      </button>
      <p className="mt-3 text-center text-[11px] leading-5 text-muted">
        Precio antes de IVA. Anticipo del 50% al confirmar. Sujeto a
        disponibilidad para tu fecha.
      </p>
    </div>
  );
}

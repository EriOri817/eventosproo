"use client";

import { ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import type { CatalogItem } from "@/types";
import { useCart } from "@/lib/cart-store";
import { useUiStore } from "@/lib/ui-store";
import { cn } from "@/lib/utils";

export function AddToCartButton({
  item,
  quantity = 1,
  hours = 4,
  className,
  label,
  openDrawer = true,
}: {
  item: CatalogItem;
  quantity?: number;
  hours?: number;
  className?: string;
  label?: string;
  openDrawer?: boolean;
}) {
  const addItem = useCart((state) => state.addItem);
  const openCart = useUiStore((state) => state.openCart);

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
    if (openDrawer) openCart();
  }

  return (
    <button
      type="button"
      onClick={handleAdd}
      className={cn(className ?? "btn-primary")}
    >
      <ShoppingBag className="h-4 w-4" />
      {label ??
        (item.kind === "staff"
          ? "Contratar"
          : item.kind === "package"
            ? "Agregar paquete"
            : "Agregar al carrito")}
    </button>
  );
}

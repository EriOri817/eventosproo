import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { CartView } from "@/components/cart/cart-view";

export const metadata: Metadata = {
  title: "Carrito",
  description: "Revisa tu selección y los datos de tu evento.",
};

export default function CartPage() {
  return (
    <section className="section-space">
      <div className="page-shell">
        <div className="mb-8 flex items-center gap-1.5 text-xs font-semibold text-muted">
          <Link href="/" className="hover:text-ink">
            Inicio
          </Link>
          <ChevronRight className="h-3 w-3" />
          <span className="text-ink">Carrito</span>
        </div>
        <h1 className="display-title">Tu evento, casi listo.</h1>
        <p className="body-copy mt-3 max-w-2xl">
          Revisa los detalles, ajusta cantidades y continúa al pago seguro.
        </p>
        <div className="mt-10">
          <CartView />
        </div>
      </div>
    </section>
  );
}

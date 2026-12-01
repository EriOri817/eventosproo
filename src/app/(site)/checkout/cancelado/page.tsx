import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, HelpCircle } from "lucide-react";

export const metadata: Metadata = {
  title: "Pago cancelado",
};

export default function CheckoutCancelPage() {
  return (
    <section className="section-space">
      <div className="page-shell">
        <div className="mx-auto max-w-xl rounded-[2rem] border border-ink/10 bg-white p-8 text-center shadow-lg sm:p-12">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-lemon/35 text-ink">
            <HelpCircle className="h-8 w-8" />
          </span>
          <h1 className="mt-5 font-display text-3xl font-semibold">
            El pago no se completó.
          </h1>
          <p className="mt-3 text-sm leading-7 text-muted">
            Tu pedido quedó guardado, pero no se cobró nada. Puedes volver al
            carrito y reintentar el pago.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/carrito" className="btn-primary">
              <ArrowLeft className="h-4 w-4" />
              Volver al carrito
            </Link>
            <Link href="/contacto" className="btn-secondary">
              Necesito ayuda
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

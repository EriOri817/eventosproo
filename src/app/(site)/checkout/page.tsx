import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { getSession } from "@/lib/auth";
import { CheckoutForm } from "@/components/checkout/checkout-form";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Completa los datos de tu evento y paga de forma segura.",
};

export default async function CheckoutPage() {
  const session = await getSession();

  return (
    <section className="section-space">
      <div className="page-shell">
        <div className="mb-8 flex items-center gap-1.5 text-xs font-semibold text-muted">
          <Link href="/" className="hover:text-ink">
            Inicio
          </Link>
          <ChevronRight className="h-3 w-3" />
          <Link href="/carrito" className="hover:text-ink">
            Carrito
          </Link>
          <ChevronRight className="h-3 w-3" />
          <span className="text-ink">Checkout</span>
        </div>
        <h1 className="display-title">El último paso para hacerlo realidad.</h1>
        <p className="body-copy mt-3 max-w-2xl">
          Completa tus datos y elige cómo pagar. La reserva se confirma al recibir
          el pago.
        </p>
        <div className="mt-10">
          <CheckoutForm
            initialCustomer={
              session
                ? { name: session.name, email: session.email }
                : undefined
            }
          />
        </div>
      </div>
    </section>
  );
}

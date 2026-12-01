import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { Sparkles } from "lucide-react";
import { getSession } from "@/lib/auth";
import { isDemoMode } from "@/lib/env";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Crear cuenta",
  description: "Crea tu cuenta de EventosPro para gestionar tus eventos.",
};

export default async function RegisterPage() {
  const session = await getSession();
  if (session) redirect(session.role === "admin" ? "/admin" : "/cuenta");

  return (
    <section className="py-10 sm:py-16">
      <div className="page-shell grid overflow-hidden rounded-[2.5rem] border border-ink/10 bg-white shadow-xl lg:grid-cols-2">
        <div className="flex items-center justify-center p-6 sm:p-10">
          <div className="w-full max-w-md">
            <p className="eyebrow">Únete</p>
            <h1 className="mt-2 font-display text-4xl font-semibold tracking-[-0.04em]">
              Crea tu cuenta
            </h1>
            <p className="mt-2 text-sm leading-6 text-muted">
              Guarda tus eventos, consulta facturas y recibe seguimiento de tu
              asesor.
            </p>
            <div className="mt-7">
              <RegisterForm />
            </div>
            {isDemoMode() ? (
              <p className="mt-5 rounded-xl bg-lemon/20 px-3 py-2 text-[11px] leading-5 text-ink/60">
                Modo demo: la cuenta se guarda en memoria mientras el servidor
                esté corriendo. Con Odoo configurado, se crea un usuario portal
                real.
              </p>
            ) : null}
          </div>
        </div>
        <div className="relative hidden min-h-[600px] lg:block">
          <Image
            src="https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=82"
            alt="Fiesta con confeti"
            fill
            sizes="50vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent" />
          <div className="absolute bottom-8 right-8 max-w-xs text-right text-cream">
            <Sparkles className="ml-auto h-7 w-7 text-lemon" />
            <p className="mt-4 font-display text-3xl leading-tight font-semibold">
              Cada detalle, en un solo lugar.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

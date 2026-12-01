import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { Sparkles } from "lucide-react";
import { getSession } from "@/lib/auth";
import { isDemoMode } from "@/lib/env";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Ingresar",
  description: "Accede a tu cuenta de EventosPro.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [session, params] = await Promise.all([getSession(), searchParams]);
  if (session) redirect(session.role === "admin" ? "/admin" : "/cuenta");
  const next = typeof params.next === "string" ? params.next : undefined;

  return (
    <section className="py-10 sm:py-16">
      <div className="page-shell grid overflow-hidden rounded-[2.5rem] border border-ink/10 bg-white shadow-xl lg:grid-cols-2">
        <div className="relative hidden min-h-[600px] lg:block">
          <Image
            src="https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=82"
            alt="Pareja de novios"
            fill
            sizes="50vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent" />
          <div className="absolute bottom-8 left-8 right-8 text-cream">
            <Sparkles className="h-7 w-7 text-lemon" />
            <p className="mt-4 font-display text-3xl leading-tight font-semibold">
              Tus eventos, tus recuerdos, en un solo lugar.
            </p>
            <p className="mt-2 text-sm text-cream/60">
              Consulta pedidos, cotizaciones y facturas desde tu cuenta.
            </p>
          </div>
        </div>
        <div className="flex items-center justify-center p-6 sm:p-10">
          <div className="w-full max-w-sm">
            <p className="eyebrow">Bienvenido</p>
            <h1 className="mt-2 font-display text-4xl font-semibold tracking-[-0.04em]">
              Ingresa a tu cuenta
            </h1>
            <p className="mt-2 text-sm leading-6 text-muted">
              Tus pedidos, cotizaciones y detalles del evento te esperan.
            </p>
            <div className="mt-7">
              <LoginForm next={next} demo={isDemoMode()} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

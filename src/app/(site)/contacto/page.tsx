import type { Metadata } from "next";
import Image from "next/image";
import {
  Clock3,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Sparkles,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { ContactForm } from "@/components/site/contact-form";
import { Badge } from "@/components/ui/section-heading";

export const metadata: Metadata = {
  title: "Contacto",
  description: "Hablemos de tu evento. Escríbenos y te contactamos en menos de 24 horas.",
};

export default function ContactoPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-ink/10">
        <div className="pointer-events-none absolute -left-20 top-0 h-72 w-72 rounded-full bg-aqua/15 blur-3xl" />
        <div className="page-shell grid gap-8 py-12 lg:grid-cols-2 lg:items-center lg:py-16">
          <div>
            <Badge tone="coral">
              <Sparkles className="h-3 w-3" />
              Hablemos
            </Badge>
            <h1 className="display-title mt-4">
              Tu idea merece
              <span className="gradient-text"> una buena conversación.</span>
            </h1>
            <p className="body-copy mt-4 max-w-xl">
              Cuéntanos fecha, lugar y lo que imaginas. Te respondemos con
              opciones, disponibilidad y una propuesta clara.
            </p>
            <div className="mt-7 grid gap-3 text-sm text-ink/70 sm:grid-cols-2">
              <a
                href={`tel:${siteConfig.phone.replace(/\s/g, "")}`}
                className="flex items-center gap-2 rounded-xl bg-white/70 px-3 py-2.5"
              >
                <Phone className="h-4 w-4 text-coral" />
                {siteConfig.phone}
              </a>
              <a
                href={`mailto:${siteConfig.email}`}
                className="flex items-center gap-2 rounded-xl bg-white/70 px-3 py-2.5"
              >
                <Mail className="h-4 w-4 text-coral" />
                {siteConfig.email}
              </a>
              <div className="flex items-center gap-2 rounded-xl bg-white/70 px-3 py-2.5">
                <MapPin className="h-4 w-4 text-coral" />
                {siteConfig.address}
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-white/70 px-3 py-2.5">
                <Clock3 className="h-4 w-4 text-coral" />
                Lun–Vie · 9:00–18:00
              </div>
            </div>
            <a
              href={`https://wa.me/${siteConfig.whatsapp}`}
              target="_blank"
              rel="noreferrer"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-sm font-bold text-white shadow-lg transition hover:-translate-y-0.5"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp directo
            </a>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] border-4 border-white shadow-xl">
            <Image
              src="https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=82"
              alt="Equipo de EventosPro en un evento"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/55 to-transparent" />
            <div className="absolute bottom-5 left-5 rounded-2xl bg-cream/95 px-4 py-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
                Tiempo de respuesta
              </p>
              <p className="font-display text-xl font-semibold">
                Menos de 24 horas
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section-space">
        <div className="page-shell grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          <div>
            <p className="eyebrow">Escríbenos</p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
              ¿Qué tienes en mente?
            </h2>
            <p className="mt-3 text-sm leading-7 text-muted">
              No necesitas tener todo definido. Con la fecha, el número de
              invitados y una idea del estilo podemos empezar.
            </p>
            <div className="mt-6 rounded-2xl bg-lemon/25 p-4 text-xs leading-6 text-ink/70">
              <p className="font-bold text-ink">Tip para cotizar más rápido</p>
              <p className="mt-1">
                Incluye si el evento es interior o exterior, si necesitas
                hospedaje y si tienes proveedores que quieras conservar.
              </p>
            </div>
          </div>
          <ContactForm />
        </div>
      </section>
    </>
  );
}

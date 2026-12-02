import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import { faqs } from "@/data/catalog";
import { siteConfig } from "@/config/site";
import { SectionHeading } from "@/components/ui/section-heading";

export const metadata: Metadata = {
  title: "Preguntas frecuentes",
  description: "Respuestas sobre paquetes, pagos, anticipos, facturación y logística.",
};

export default function FaqPage() {
  return (
    <>
      <section className="border-b border-ink/10">
        <div className="page-shell py-12 lg:py-16">
          <SectionHeading
            eyebrow="Ayuda"
            title="Preguntas frecuentes."
            description="Todo lo que necesitas saber antes de reservar. Si no encuentras tu respuesta, escríbenos."
          />
        </div>
      </section>
      <section className="section-space">
        <div className="page-shell grid gap-8 lg:grid-cols-[0.7fr_1.3fr]">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <div className="card p-6">
              <MessageCircle className="h-8 w-8 text-coral" />
              <h2 className="mt-3 font-display text-2xl font-semibold">
                ¿Tienes otra pregunta?
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted">
                Un asesor real puede ayudarte a aterrizar tu idea.
              </p>
              <a
                href={`https://wa.me/${siteConfig.whatsapp}`}
                target="_blank"
                rel="noreferrer"
                className="btn-primary mt-4 w-full"
              >
                WhatsApp
              </a>
              <Link href="/contacto" className="btn-secondary mt-2 w-full">
                Formulario
              </Link>
            </div>
          </div>
          <div className="space-y-3">
            {faqs.map((faq, index) => (
              <details
                key={faq.question}
                className="group rounded-2xl border border-ink/10 bg-white px-5 py-4"
                open={index === 0}
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold text-ink">
                  {faq.question}
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-cream text-ink transition group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-6 text-muted">{faq.answer}</p>
              </details>
            ))}
            <div className="rounded-2xl border border-coral/20 bg-coral/5 p-5">
              <p className="text-sm font-bold text-ink">
                ¿Tu pregunta no está aquí?
              </p>
              <p className="mt-1 text-xs text-muted">
                Escríbenos y la agregamos. También podemos cotizar casos
                especiales.
              </p>
              <Link
                href="/contacto"
                className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-coral"
              >
                Contactar
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

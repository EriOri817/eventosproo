import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { faqs, gallery, packages, staff } from "@/data/catalog";
import { formatCurrency } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Eventos privados y corporativos en CDMX",
  description:
    "Paquetes, mobiliario, banquetes y personal para bodas, XV años y eventos de empresa en Ciudad de México. Cotiza tu fecha y paga el anticipo en línea.",
};

const steps = [
  {
    number: "01",
    title: "Elige fecha, invitados y paquete",
    body: "Usa el cotizador para definir el tipo de evento, la sede y los servicios que necesitas.",
  },
  {
    number: "02",
    title: "Recibe disponibilidad y precio",
    body: "Revisamos inventario y proveedores para tu fecha. Te enviamos el desglose con IVA y anticipo.",
  },
  {
    number: "03",
    title: "Paga el anticipo en línea",
    body: "Reserva con el 50 % por Stripe. El pedido y la factura quedan registrados en Odoo.",
  },
];

const personal = staff.filter((person) =>
  ["STF-COORDINADOR", "STF-MESERO", "STF-BARTENDER", "STF-CHEF"].includes(
    person.sku,
  ),
);

export default function HomePage() {
  return (
    <>
      <section className="border-b border-ink/10">
        <div className="page-shell grid min-h-[calc(100svh-72px)] gap-12 py-14 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:py-20">
          <div>
            <p className="text-sm text-muted">
              Paquetes desde {formatCurrency(28900)} MXN, antes de IVA.
            </p>
            <h1 className="display-title-xl mt-5 max-w-[18ch]">
              Eventos privados y corporativos en CDMX.
            </h1>
            <p className="body-copy mt-6 max-w-xl">
              Paquetes, mobiliario, banquetes y personal para bodas, XV años y
              eventos de empresa. Cotiza tu fecha y paga el anticipo en línea.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/cotizador" className="btn-primary">
                Cotizar evento
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/paquetes" className="btn-secondary">
                Ver paquetes
              </Link>
            </div>
            <p className="mt-8 text-sm text-muted">
              Anticipo 50 % · IVA 16 % · Pago seguro con Stripe
            </p>
          </div>

          <div className="relative">
            <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-ink/5">
              <Image
                src="https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1400&q=85"
                alt="Mesa de boda con flores y luz cálida"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 48vw"
                className="object-cover"
              />
            </div>
            <Link
              href="/catalogo/paquete-boda-de-ensueno"
              className="absolute bottom-5 left-5 right-5 flex items-center justify-between gap-4 rounded-lg border border-ink/10 bg-paper px-4 py-3 transition hover:border-ink/30 sm:right-auto sm:max-w-xs"
            >
              <span>
                <span className="block text-xs text-muted">Paquete Boda</span>
                <span className="mt-0.5 block font-display text-xl">
                  Desde {formatCurrency(129900)}
                </span>
              </span>
              <ArrowUpRight className="h-4 w-4 shrink-0" />
            </Link>
          </div>
        </div>
      </section>

      <section className="border-b border-ink/10 py-20 lg:py-28">
        <div className="page-shell grid gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
          <div>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow">Paquetes</p>
                <h2 className="display-title mt-2">Paquetes y precios</h2>
              </div>
              <Link
                href="/paquetes"
                className="inline-flex items-center gap-1 text-sm font-medium text-ink underline decoration-ink/20 underline-offset-4 hover:decoration-ink"
              >
                Ver todos
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <p className="mt-4 max-w-xl text-base leading-7 text-muted">
              Elige una base y agrega mobiliario, servicios o personal. Todos los
              paquetes incluyen montaje y coordinación.
            </p>

            <div className="mt-8 border-t border-ink/10">
              {packages.map((item) => (
                <Link
                  key={item.sku}
                  href={`/catalogo/${item.slug}`}
                  className="group grid grid-cols-[1fr_auto] gap-4 border-b border-ink/10 py-5 transition hover:bg-paper"
                >
                  <span>
                    <span className="block font-display text-2xl leading-7">
                      {item.name}
                    </span>
                    <span className="mt-1 block text-sm leading-6 text-muted">
                      {item.shortDescription}
                    </span>
                  </span>
                  <span className="text-right">
                    <span className="block text-sm font-medium">
                      {formatCurrency(item.price)}
                    </span>
                    <span className="mt-1 block text-xs text-muted">
                      + IVA · por evento
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </div>

          <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-ink/5">
            <Image
              src="https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=82"
              alt="Pareja de novios en una recepción"
              fill
              sizes="(max-width: 1024px) 100vw, 45vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      <section className="border-b border-ink/10 py-16 lg:py-20">
        <div className="page-shell">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Galería</p>
              <h2 className="display-title mt-2">Eventos recientes</h2>
            </div>
            <Link
              href="/galeria"
              className="inline-flex items-center gap-1 text-sm font-medium text-ink underline decoration-ink/20 underline-offset-4 hover:decoration-ink"
            >
              Ver galería
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <p className="mt-4 max-w-xl text-base leading-7 text-muted">
            Bodas, XV años, eventos corporativos y celebraciones en Ciudad de
            México.
          </p>

          <div className="home-gallery mt-8">
            {[gallery[4], gallery[3], gallery[7]].map((item, index) => (
              <div
                key={item.src}
                className="relative overflow-hidden rounded-lg bg-ink/5"
              >
                <Image
                  src={item.src}
                  alt={item.alt}
                  width={index === 0 ? 1600 : 1000}
                  height={index === 0 ? 500 : 700}
                  className="h-full w-full object-cover transition duration-500 hover:scale-[1.03]"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-ink/10 py-20 lg:py-28">
        <div className="page-shell grid gap-14 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
          <div>
            <p className="eyebrow">Reserva</p>
            <h2 className="display-title mt-2">Cómo reservar tu fecha</h2>
            <div className="mt-8 border-t border-ink/10">
              {steps.map((step) => (
                <div
                  key={step.number}
                  className="grid grid-cols-[48px_1fr] gap-4 border-b border-ink/10 py-6"
                >
                  <span className="font-display text-2xl text-coral">
                    {step.number}
                  </span>
                  <div>
                    <h3 className="text-base font-medium">{step.title}</h3>
                    <p className="mt-1 text-sm leading-6 text-muted">
                      {step.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-6 text-sm leading-6 text-muted">
              Si necesitas ajustar la propuesta, un asesor revisa contigo
              inventario, personal y horarios.
            </p>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-ink/5">
            <Image
              src="https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1400&q=82"
              alt="Montaje de un evento corporativo"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      <section className="border-b border-ink/10 py-20 lg:py-28">
        <div className="page-shell grid gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
          <div>
            <p className="eyebrow">Personal</p>
            <h2 className="display-title mt-2">Personal y producción</h2>
            <p className="mt-4 max-w-xl text-base leading-7 text-muted">
              Contrata por hora al equipo que tu evento necesita. También puedes
              agregarlo a un paquete.
            </p>
            <div className="mt-8 border-t border-ink/10">
              {personal.map((person) => (
                <Link
                  key={person.sku}
                  href={`/catalogo/${person.slug}`}
                  className="group flex items-center justify-between gap-4 border-b border-ink/10 py-4 transition hover:bg-paper"
                >
                  <span>
                    <span className="block text-base font-medium">
                      {person.role}
                    </span>
                    <span className="mt-0.5 block text-sm text-muted">
                      {person.experience} de experiencia ·{" "}
                      {person.languages?.join(", ")}
                    </span>
                  </span>
                  <span className="text-right text-sm">
                    {formatCurrency(person.price)}
                    <span className="block text-xs text-muted">por hora</span>
                  </span>
                </Link>
              ))}
            </div>
            <Link
              href="/personal"
              className="mt-6 inline-flex items-center gap-1 text-sm font-medium text-ink underline decoration-ink/20 underline-offset-4 hover:decoration-ink"
            >
              Ver todo el personal
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-ink/5">
            <Image
              src="https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1200&q=82"
              alt="Servicio de catering durante un evento"
              fill
              sizes="(max-width: 1024px) 100vw, 45vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      <section className="py-20 lg:py-28">
        <div className="page-shell grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
          <div>
            <p className="eyebrow">Preguntas</p>
            <h2 className="display-title mt-2">Antes de reservar</h2>
            <div className="mt-8 border-t border-ink/10">
              {faqs.slice(0, 4).map((faq) => (
                <div key={faq.question} className="border-b border-ink/10 py-5">
                  <h3 className="font-display text-2xl leading-7">
                    {faq.question}
                  </h3>
                  <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
                    {faq.answer}
                  </p>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-xl bg-[#f1e6da] p-6 sm:p-8">
            <p className="text-sm text-muted">Condiciones de compra</p>
            <h3 className="mt-2 font-display text-3xl leading-tight">
              Todo claro antes de pagar.
            </h3>
            <div className="mt-6 border-t border-ink/15">
              {[
                ["Anticipo", "50 % del total"],
                ["Impuestos", "IVA 16 %"],
                ["Pago", "Stripe Checkout"],
                ["Factura", "Emitida desde Odoo"],
                ["Cobertura", "CDMX y Estado de México"],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex items-center justify-between gap-4 border-b border-ink/10 py-3 text-sm"
                >
                  <span className="text-muted">{label}</span>
                  <span className="text-right font-medium">{value}</span>
                </div>
              ))}
            </div>
            <Link
              href="/cotizador"
              className="mt-6 inline-flex items-center gap-1 text-sm font-medium text-ink underline decoration-ink/20 underline-offset-4 hover:decoration-ink"
            >
              Consultar disponibilidad
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

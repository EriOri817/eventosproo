import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { gallery } from "@/data/catalog";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Nosotros",
  description:
    "Equipo de producción de eventos privados y corporativos en Ciudad de México.",
};

const principles = [
  {
    title: "Un responsable por evento",
    body: "Coordinación, proveedores y montaje se revisan con una sola persona de principio a fin.",
  },
  {
    title: "Precios desglosados",
    body: "Cada paquete muestra qué incluye y qué se puede agregar. El IVA y el anticipo se calculan antes de pagar.",
  },
  {
    title: "Proveedores con respaldo",
    body: "Trabajamos con mobiliario, cocina, audio y personal que ya conocemos y podemos confirmar para tu fecha.",
  },
  {
    title: "Seguimiento en Odoo",
    body: "El pedido, el inventario y la factura quedan en el ERP para que no dependan de una conversación.",
  },
];

const process = [
  ["01", "Diagnóstico", "Fecha, sede, invitados y presupuesto."],
  ["02", "Propuesta", "Paquete, servicios y personal con precio."],
  ["03", "Producción", "Montaje, coordinación y proveedores."],
  ["04", "Cierre", "Factura, pagos y entrega de la sede."],
];

export default function NosotrosPage() {
  return (
    <>
      <section className="border-b border-ink/10">
        <div className="page-shell grid gap-10 py-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-20">
          <div>
            <p className="text-sm text-muted">
              {siteConfig.coverage}
            </p>
            <h1 className="display-title mt-4 max-w-2xl">
              Producción de eventos privados y corporativos.
            </h1>
            <p className="body-copy mt-4 max-w-xl">
              EventosPro coordina paquetes, mobiliario, banquetes y personal para
              bodas, XV años y eventos de empresa. Trabajamos con una lista
              cerrada de proveedores y un pedido claro desde la cotización.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/cotizador" className="btn-primary">
                Cotizar evento
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/contacto" className="btn-secondary">
                Hablar con el equipo
              </Link>
            </div>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-ink/5">
            <Image
              src="https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1400&q=82"
              alt="Montaje de un evento corporativo"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 45vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      <section className="border-b border-ink/10 py-16 lg:py-24">
        <div className="page-shell grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="eyebrow">Cómo trabajamos</p>
            <h2 className="display-title mt-2">Un evento, un responsable.</h2>
          </div>
          <div className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
            {principles.map((principle) => (
              <div key={principle.title} className="border-t border-ink/15 pt-4">
                <h3 className="text-base font-medium">{principle.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">
                  {principle.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-ink/10 py-16 lg:py-24">
        <div className="page-shell grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
          <div>
            <p className="eyebrow">Proceso</p>
            <h2 className="display-title mt-2">De la fecha a la entrega.</h2>
            <div className="mt-8 border-t border-ink/10">
              {process.map(([number, title, body]) => (
                <div
                  key={number}
                  className="grid grid-cols-[48px_1fr] gap-4 border-b border-ink/10 py-5"
                >
                  <span className="font-display text-2xl text-coral">
                    {number}
                  </span>
                  <div>
                    <h3 className="text-base font-medium">{title}</h3>
                    <p className="mt-1 text-sm leading-6 text-muted">{body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {gallery.slice(1, 5).map((image) => (
              <div
                key={image.src}
                className="relative aspect-square overflow-hidden rounded-lg bg-ink/5"
              >
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  sizes="(max-width: 768px) 50vw, 25vw"
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

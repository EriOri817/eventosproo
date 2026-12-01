import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { gallery } from "@/data/catalog";
import { SectionHeading } from "@/components/ui/section-heading";

export const metadata: Metadata = {
  title: "Galería",
  description: "Momentos reales de eventos producidos por EventosPro.",
};

export default function GaleriaPage() {
  return (
    <>
      <section className="border-b border-ink/10">
        <div className="page-shell py-12 lg:py-16">
          <SectionHeading
            eyebrow="Galería"
            title="Momentos que hablan por nosotros."
            description="Luz, color, personas y detalles. Una pequeña muestra de lo que pasa cuando todo se coordina con intención."
          />
        </div>
      </section>
      <section className="section-space">
        <div className="page-shell">
          <div className="grid auto-rows-[180px] grid-cols-2 gap-3 sm:auto-rows-[240px] md:grid-cols-4">
            {[...gallery, ...gallery.slice(0, 4)].map((item, index) => (
              <div
                key={`${item.src}-${index}`}
                className={`group relative overflow-hidden rounded-2xl ${item.span}`}
              >
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  sizes="(max-width: 768px) 50vw, 25vw"
                  className="object-cover transition duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/30 to-transparent opacity-0 transition group-hover:opacity-100" />
              </div>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link href="/cotizador" className="btn-primary">
              Quiero un evento así
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

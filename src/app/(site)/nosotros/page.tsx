import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Heart, Sparkles, Star, Users } from "lucide-react";
import { stats, staff } from "@/data/catalog";
import { SectionHeading, Badge } from "@/components/ui/section-heading";

export const metadata: Metadata = {
  title: "Nosotros",
  description:
    "Somos un equipo de producción y experiencias que convierte ideas en eventos inolvidables.",
};

const values = [
  {
    icon: <Heart className="h-5 w-5" />,
    title: "Cuidamos los detalles",
    text: "Lo pequeño es lo que hace que un evento se sienta distinto.",
  },
  {
    icon: <Users className="h-5 w-5" />,
    title: "Trabajamos en equipo",
    text: "Coordinación, proveedores y staff alineados con una sola visión.",
  },
  {
    icon: <Sparkles className="h-5 w-5" />,
    title: "Diseñamos experiencias",
    text: "No llenamos un salón: creamos una historia que se recuerda.",
  },
  {
    icon: <Star className="h-5 w-5" />,
    title: "Cumplimos",
    text: "Lo que prometemos en la cotización es lo que sucede el día del evento.",
  },
];

export default function NosotrosPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-ink/10">
        <div className="pointer-events-none absolute -right-24 top-0 h-80 w-80 rounded-full bg-coral/15 blur-3xl" />
        <div className="page-shell grid gap-10 py-12 lg:grid-cols-2 lg:items-center lg:py-20">
          <div>
            <Badge tone="coral">
              <Sparkles className="h-3 w-3" />
              Nosotros
            </Badge>
            <h1 className="display-title mt-4">
              Hacemos que lo imaginado
              <span className="gradient-text"> suceda.</span>
            </h1>
            <p className="body-copy mt-4 max-w-xl">
              EventosPro nació de una idea simple: un evento no se trata de
              llenar un espacio, sino de crear un momento que la gente sienta.
              Desde 2014 producimos bodas, XV años, eventos corporativos y
              celebraciones con un equipo que cuida cada detalle.
            </p>
            <div className="mt-7 grid grid-cols-2 gap-4">
              {stats.map((stat) => (
                <div key={stat.label} className="rounded-2xl bg-white/70 p-4">
                  <p className="font-display text-3xl font-semibold tracking-[-0.04em]">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.13em] text-muted">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2.5rem] border-4 border-white shadow-xl">
            <Image
              src="https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=82"
              alt="Equipo de EventosPro produciendo un evento"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/55 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 rounded-2xl bg-cream/95 p-4">
              <p className="font-display text-xl font-semibold">
                “El mejor evento es el que se disfruta, no el que se sufre.”
              </p>
              <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
                Nuestra filosofía
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section-space">
        <div className="page-shell">
          <SectionHeading
            eyebrow="Lo que nos mueve"
            title="Cuatro cosas que no negociamos."
            align="center"
          />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((value) => (
              <div key={value.title} className="card p-5">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-coral/10 text-coral">
                  {value.icon}
                </span>
                <h3 className="mt-4 font-display text-xl font-semibold">
                  {value.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted">{value.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-space bg-[#fffdf9]">
        <div className="page-shell">
          <SectionHeading
            eyebrow="Nuestro equipo"
            title="Detrás de cada evento hay personas."
            description="Coordinación, gastronomía, producción, contenido y servicio. Un equipo multidisciplinario que se involucra."
          />
          <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
            {staff.slice(0, 8).map((member) => (
              <Link
                key={member.sku}
                href={`/catalogo/${member.slug}`}
                className="group relative aspect-[4/5] overflow-hidden rounded-2xl"
              >
                <Image
                  src={member.image}
                  alt={member.name}
                  fill
                  sizes="(max-width: 768px) 50vw, 25vw"
                  className="object-cover transition duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/80 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-3 text-cream">
                  <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-lemon">
                    {member.role}
                  </p>
                  <p className="mt-0.5 text-sm font-bold">{member.name}</p>
                </div>
              </Link>
            ))}
          </div>
          <div className="mt-8 text-center">
            <Link href="/personal" className="btn-secondary">
              Conocer al equipo
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

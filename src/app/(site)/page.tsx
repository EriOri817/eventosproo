import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  Heart,
  MapPin,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import {
  eventTypes,
  faqs,
  gallery,
  packages,
  products,
  services,
  staff,
  stats,
  testimonials,
} from "@/data/catalog";
import { siteConfig } from "@/config/site";
import { todayISO } from "@/lib/utils";
import { CatalogCard } from "@/components/site/catalog-card";
import { SectionHeading, Badge } from "@/components/ui/section-heading";
import { Icon } from "@/components/ui/icon";

export const metadata: Metadata = {
  title: "Eventos inolvidables, a tu manera",
  description:
    "Paquetes, mobiliario, servicios y personal para bodas, XV años, eventos corporativos y celebraciones en CDMX y área metropolitana.",
};

export default function HomePage() {
  const featuredPackages = packages.slice(0, 3);
  const featuredProducts = products.slice(0, 3);
  const featuredServices = services.slice(0, 3);
  const featuredStaff = staff.slice(0, 4);

  return (
    <>
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -left-32 top-10 h-96 w-96 rounded-full bg-lemon/35 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 top-40 h-96 w-96 rounded-full bg-coral/20 blur-3xl" />
        <div className="page-shell relative grid gap-12 py-14 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:py-24">
          <div className="relative z-10">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="coral">
                <Sparkles className="h-3 w-3" />
                Eventos con alma
              </Badge>
              <Badge tone="aqua">
                <MapPin className="h-3 w-3" />
                {siteConfig.coverage}
              </Badge>
            </div>

            <h1 className="display-title-xl mt-6">
              Tu evento,
              <br />
              <span className="gradient-text">a tu manera.</span>
            </h1>

            <p className="body-copy mt-6 max-w-xl">
              Diseñamos, producimos y ejecutamos celebraciones que se sienten.
              Elige un paquete o arma tu evento con mobiliario, servicios y
              personal increíble.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/cotizador" className="btn-coral">
                Cotiza tu evento
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/paquetes" className="btn-secondary">
                Ver paquetes
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-3 text-xs font-semibold text-ink/60">
              <span className="flex items-center gap-2">
                <span className="grid h-5 w-5 place-items-center rounded-full bg-aqua/15 text-aqua">
                  <Check className="h-3 w-3" />
                </span>
                Cotización sin costo
              </span>
              <span className="flex items-center gap-2">
                <span className="grid h-5 w-5 place-items-center rounded-full bg-aqua/15 text-aqua">
                  <Check className="h-3 w-3" />
                </span>
                Anticipo del 50%
              </span>
              <span className="flex items-center gap-2">
                <span className="grid h-5 w-5 place-items-center rounded-full bg-aqua/15 text-aqua">
                  <Check className="h-3 w-3" />
                </span>
                Pago seguro
              </span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2.5rem] border-4 border-white shadow-[0_30px_80px_rgba(36,16,47,0.22)] sm:aspect-[5/5]">
              <Image
                src="https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1400&q=85"
                alt="Mesa de boda con decoración floral y luces cálidas"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4 text-cream">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-cream/65">
                    Boda · Valle de Bravo
                  </p>
                  <p className="mt-1 font-display text-2xl font-semibold">
                    Un día para siempre
                  </p>
                </div>
                <span className="grid h-11 w-11 place-items-center rounded-full bg-cream/15 backdrop-blur">
                  <Heart className="h-5 w-5 fill-coral text-coral" />
                </span>
              </div>
            </div>

            <div className="absolute -left-4 top-8 hidden w-44 rotate-[-6deg] rounded-2xl bg-cream p-3 shadow-xl sm:block lg:-left-10">
              <div className="flex items-center gap-2">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-lemon text-ink">
                  <CalendarDays className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-muted">
                    Próximo evento
                  </p>
                  <p className="text-xs font-bold">Sábado · 7:00 pm</p>
                </div>
              </div>
            </div>

            <div className="absolute -right-3 bottom-14 hidden w-48 rotate-[5deg] rounded-2xl bg-aqua p-3 text-white shadow-xl sm:block lg:-right-8">
              <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-white/70">
                Calificación
              </p>
              <div className="mt-1 flex items-center gap-1.5">
                <Star className="h-4 w-4 fill-lemon text-lemon" />
                <span className="font-display text-xl font-bold">4.9/5</span>
              </div>
              <p className="mt-0.5 text-[10px] text-white/75">
                480+ eventos increíbles
              </p>
            </div>

            <div className="absolute -right-2 -top-4 hidden h-20 w-20 animate-float-slow items-center justify-center rounded-full bg-lemon text-ink shadow-lg sm:flex">
              <Sparkles className="h-8 w-8" />
            </div>
            <div className="absolute -bottom-5 left-10 hidden h-14 w-14 animate-float items-center justify-center rounded-2xl bg-coral text-white shadow-lg sm:flex">
              <Users className="h-6 w-6" />
            </div>
          </div>
        </div>

        <div className="page-shell relative z-10 pb-10">
          <form
            action="/cotizador"
            className="grid gap-3 rounded-[2rem] border border-ink/10 bg-white/85 p-4 shadow-[0_24px_60px_rgba(36,16,47,0.1)] backdrop-blur-xl sm:grid-cols-2 lg:grid-cols-[1.15fr_1fr_0.7fr_auto] lg:items-end"
          >
            <label>
              <span className="label">Tipo de evento</span>
              <select name="type" className="input" defaultValue="boda">
                {eventTypes.map((event) => (
                  <option key={event.id} value={event.id}>
                    {event.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span className="label">Fecha</span>
              <input
                name="date"
                type="date"
                min={todayISO()}
                className="input"
                aria-label="Fecha del evento"
              />
            </label>
            <label>
              <span className="label">Invitados</span>
              <input
                name="guests"
                type="number"
                min={10}
                max={1000}
                defaultValue={100}
                className="input"
              />
            </label>
            <button type="submit" className="btn-coral h-[46px]">
              Ver mi cotización
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>
      </section>

      <div className="overflow-hidden border-y border-ink/10 bg-ink py-4 text-cream">
        <div className="flex w-max animate-marquee gap-8 whitespace-nowrap text-xs font-bold uppercase tracking-[0.2em] text-cream/70">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex gap-8">
              <span>Bodas</span>
              <span className="text-coral">✦</span>
              <span>XV Años</span>
              <span className="text-lemon">✦</span>
              <span>Corporativos</span>
              <span className="text-aqua">✦</span>
              <span>Cumpleaños</span>
              <span className="text-coral">✦</span>
              <span>Graduaciones</span>
              <span className="text-lemon">✦</span>
              <span>Conciertos</span>
              <span className="text-aqua">✦</span>
            </div>
          ))}
        </div>
      </div>

      <section className="section-space">
        <div className="page-shell">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="¿Qué celebramos?"
              title="Cada evento tiene su propia energía."
              description="Elige el tipo de experiencia y te mostramos paquetes, servicios y personal que encajan contigo."
            />
            <Link href="/cotizador" className="btn-secondary shrink-0">
              Personalizar mi evento
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {eventTypes.map((event) => (
              <Link
                key={event.id}
                href={`/cotizador?type=${event.id}`}
                className="group relative aspect-[4/3] overflow-hidden rounded-3xl border border-ink/10"
              >
                <Image
                  src={event.image}
                  alt={event.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 text-cream">
                  <div>
                    <span className="grid h-9 w-9 place-items-center rounded-xl bg-cream/15 backdrop-blur">
                      <Icon name={event.icon} className="h-4 w-4" />
                    </span>
                    <h3 className="mt-2 font-display text-2xl font-semibold">
                      {event.name}
                    </h3>
                    <p className="mt-1 max-w-[16rem] text-xs leading-5 text-cream/70">
                      {event.description}
                    </p>
                  </div>
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-cream text-ink transition group-hover:bg-lemon">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section-space relative overflow-hidden bg-white/55">
        <div className="pointer-events-none absolute right-0 top-0 h-80 w-80 rounded-full bg-aqua/10 blur-3xl" />
        <div className="page-shell relative">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="Paquetes"
              title="Empieza con una base increíble."
              description="Nuestros paquetes incluyen montaje, coordinación y los detalles que hacen la diferencia. Todos son personalizables."
            />
            <Link href="/paquetes" className="btn-secondary shrink-0">
              Ver todos los paquetes
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {featuredPackages.map((item) => (
              <CatalogCard key={item.sku} item={item} />
            ))}
          </div>
        </div>
      </section>

      <section className="section-space">
        <div className="page-shell">
          <SectionHeading
            eyebrow="Arma tu evento"
            title="Todo lo que necesitas, en un solo lugar."
            description="Desde una silla Tiffany hasta un chef o una pantalla LED. Combina lo que quieras y el carrito calcula todo."
            align="center"
          />

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {[
              {
                title: "Mobiliario y producción",
                description: "Sillas, mesas, carpas, audio, iluminación y pantallas.",
                href: "/productos",
                image: "https://images.unsplash.com/photo-1478146896981-b80fe463b330?auto=format&fit=crop&w=1200&q=82",
                badge: "Productos",
                tone: "lemon" as const,
              },
              {
                title: "Servicios que elevan",
                description: "Banquete, barra, foto, video, DJ, decoración y más.",
                href: "/servicios",
                image: "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1200&q=82",
                badge: "Servicios",
                tone: "coral" as const,
              },
              {
                title: "Personas que lo hacen posible",
                description: "Meseros, bartenders, chef, fotógrafo, DJ y coordinación.",
                href: "/personal",
                image: "https://images.unsplash.com/photo-1541532713592-79a0317b6b77?auto=format&fit=crop&w=1200&q=82",
                badge: "Personal",
                tone: "aqua" as const,
              },
            ].map((category) => (
              <Link
                key={category.title}
                href={category.href}
                className="group relative overflow-hidden rounded-3xl border border-ink/10 bg-ink p-6 text-cream shadow-lg"
              >
                <Image
                  src={category.image}
                  alt={category.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover opacity-35 transition duration-700 group-hover:scale-105 group-hover:opacity-45"
                />
                <div className="relative flex min-h-56 flex-col">
                  <Badge tone={category.tone}>{category.badge}</Badge>
                  <div className="mt-auto">
                    <h3 className="font-display text-2xl font-semibold">
                      {category.title}
                    </h3>
                    <p className="mt-2 max-w-xs text-sm leading-6 text-cream/65">
                      {category.description}
                    </p>
                    <span className="mt-5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-lemon">
                      Explorar
                      <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section-space bg-ink text-cream">
        <div className="page-shell">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="eyebrow text-lemon">Los favoritos</p>
              <h2 className="mt-3 font-display text-3xl leading-[1.02] font-semibold tracking-[-0.045em] sm:text-4xl lg:text-5xl">
                Detalles que hacen que te pregunten:
                <span className="text-lemon"> ¿quién lo organizó?</span>
              </h2>
            </div>
            <Link
              href="/productos"
              className="btn-secondary shrink-0 border-cream/20 bg-cream/10 text-cream hover:bg-cream hover:text-ink"
            >
              Ver productos
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredProducts.map((item) => (
              <CatalogCard key={item.sku} item={item} compact />
            ))}
          </div>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredServices.map((item) => (
              <CatalogCard key={item.sku} item={item} compact />
            ))}
          </div>
        </div>
      </section>

      <section className="section-space">
        <div className="page-shell">
          <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
            <SectionHeading
              eyebrow="El equipo"
              title="Las personas que hacen que todo fluya."
              description="Coordinación, servicio, cocina, música y contenido. Un equipo que sabe leer el momento y anticiparse a lo que sigue."
            />
            <div className="grid grid-cols-2 gap-4">
              {featuredStaff.map((member, index) => (
                <Link
                  key={member.sku}
                  href={`/catalogo/${member.slug}`}
                  className={`group relative overflow-hidden rounded-3xl border border-ink/10 bg-ink ${
                    index % 3 === 0 ? "aspect-[4/5]" : "aspect-square"
                  }`}
                >
                  <Image
                    src={member.image}
                    alt={member.name}
                    fill
                    sizes="(max-width: 768px) 50vw, 25vw"
                    className="object-cover transition duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-transparent to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-4 text-cream">
                    <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-lemon">
                      {member.role}
                    </p>
                    <p className="mt-1 font-display text-lg font-semibold">
                      {member.name}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section-space bg-[#fffdf9]">
        <div className="page-shell">
          <SectionHeading
            eyebrow="Momentos reales"
            title="Así se ve un evento EventosPro."
            description="Una mezcla de luz, color, personas y detalles que se quedan contigo."
            align="center"
          />
          <div className="mt-10 grid auto-rows-[160px] grid-cols-2 gap-3 sm:auto-rows-[200px] md:grid-cols-4">
            {gallery.map((item) => (
              <div
                key={item.src}
                className={`group relative overflow-hidden rounded-2xl ${item.span}`}
              >
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  sizes="(max-width: 768px) 50vw, 25vw"
                  className="object-cover transition duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-ink/0 transition group-hover:bg-ink/15" />
              </div>
            ))}
          </div>
          <div className="mt-8 text-center">
            <Link href="/galeria" className="btn-secondary">
              Ver galería completa
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="section-space">
        <div className="page-shell">
          <div className="grid gap-6 lg:grid-cols-3">
            {testimonials.map((testimonial) => (
              <figure
                key={testimonial.name}
                className="card relative flex flex-col p-6"
              >
                <div className="flex gap-0.5 text-tangerine">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star key={index} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
                <blockquote className="mt-4 flex-1 font-display text-xl leading-8 font-medium tracking-[-0.02em] text-ink">
                  “{testimonial.quote}”
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-3 border-t border-ink/10 pt-4">
                  <div className="relative h-11 w-11 overflow-hidden rounded-full bg-ink/10">
                    <Image
                      src={testimonial.image}
                      alt={testimonial.name}
                      fill
                      sizes="44px"
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <p className="text-sm font-bold">{testimonial.name}</p>
                    <p className="text-xs text-muted">{testimonial.event}</p>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-ink/10 bg-white/55">
        <div className="page-shell grid grid-cols-2 gap-8 py-10 lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="font-display text-4xl font-semibold tracking-[-0.05em] text-ink sm:text-5xl">
                {stat.value}
              </p>
              <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.15em] text-muted">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="section-space">
        <div className="page-shell grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <SectionHeading
            eyebrow="Preguntas frecuentes"
            title="Lo que suele preguntar la gente."
            description="Si tienes una duda que no está aquí, escríbenos por WhatsApp. Respondemos rápido."
          />
          <div className="space-y-3">
            {faqs.map((faq) => (
              <details
                key={faq.question}
                className="group rounded-2xl border border-ink/10 bg-white px-5 py-4 open:bg-white"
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
          </div>
        </div>
      </section>

      <section className="pb-16">
        <div className="page-shell">
          <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-coral via-magenta to-plum px-6 py-14 text-center text-white shadow-[0_30px_80px_rgba(36,16,47,0.2)] sm:px-12 sm:py-20">
            <div className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full border-[20px] border-lemon/30" />
            <div className="pointer-events-none absolute -bottom-24 -right-10 h-64 w-64 rounded-full bg-aqua/20 blur-2xl" />
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-white/65">
              Tu siguiente gran recuerdo empieza aquí
            </p>
            <h2 className="mx-auto mt-4 max-w-3xl font-display text-4xl leading-[0.98] font-semibold tracking-[-0.05em] sm:text-6xl">
              Cuéntanos qué imaginas.
              <br />
              Nosotros lo hacemos realidad.
            </h2>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                href="/cotizador"
                className="btn bg-cream text-ink hover:bg-lemon"
              >
                Cotizar mi evento
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/contacto"
                className="btn border border-white/30 bg-white/10 text-white hover:bg-white/20"
              >
                Hablar con un asesor
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

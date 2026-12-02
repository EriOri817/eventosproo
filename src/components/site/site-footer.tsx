import Link from "next/link";
import { ArrowRight, Mail, MapPin, MessageCircle } from "lucide-react";
import { navLinks, siteConfig } from "@/config/site";

export function SiteFooter() {
  return (
    <footer className="bg-ink text-cream">
      <div className="page-shell">
        <div className="flex flex-col justify-between gap-8 border-b border-cream/15 py-12 md:flex-row md:items-end md:py-16">
          <div>
            <p className="text-sm text-cream/55">Agenda tu fecha</p>
            <h2 className="mt-2 max-w-xl font-display text-4xl leading-[1.02] tracking-[-0.02em] sm:text-5xl">
              Cotiza tu evento con disponibilidad y precio.
            </h2>
          </div>
          <Link href="/cotizador" className="btn-primary shrink-0">
            Cotizar evento
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.3fr_0.7fr_0.7fr_1fr]">
          <div>
            <Link href="/" className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-md bg-coral font-display text-lg leading-none text-cream">
                E
              </span>
              <span className="font-display text-2xl tracking-[-0.03em]">
                EventosPro
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-6 text-cream/60">
              Producción de eventos privados y corporativos en Ciudad de México.
              Paquetes, mobiliario, banquetes y personal.
            </p>
          </div>

          <div>
            <p className="text-sm font-medium text-cream/40">Explora</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-cream/65 transition hover:text-cream"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-sm font-medium text-cream/40">Tu cuenta</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/login" className="text-cream/65 transition hover:text-cream">
                  Ingresar
                </Link>
              </li>
              <li>
                <Link href="/registro" className="text-cream/65 transition hover:text-cream">
                  Crear cuenta
                </Link>
              </li>
              <li>
                <Link href="/cuenta/pedidos" className="text-cream/65 transition hover:text-cream">
                  Mis pedidos
                </Link>
              </li>
              <li>
                <Link href="/cuenta/facturas" className="text-cream/65 transition hover:text-cream">
                  Facturas
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-sm font-medium text-cream/40">Contacto</p>
            <ul className="mt-4 space-y-3 text-sm text-cream/65">
              <li className="flex gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-coral" />
                <a href={`mailto:${siteConfig.email}`} className="hover:text-cream">
                  {siteConfig.email}
                </a>
              </li>
              <li className="flex gap-2.5">
                <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-coral" />
                <a
                  href={`https://wa.me/${siteConfig.whatsapp}`}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-cream"
                >
                  WhatsApp
                </a>
              </li>
              <li className="flex gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-coral" />
                <span>{siteConfig.address}</span>
              </li>
            </ul>
            <p className="mt-4 text-xs leading-5 text-cream/40">
              Pagos en línea con Stripe. Facturación desde Odoo.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-cream/15 py-6 text-xs text-cream/40 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {siteConfig.legalName}
          </p>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            <Link href="/aviso-de-privacidad" className="hover:text-cream">
              Aviso de privacidad
            </Link>
            <Link href="/terminos" className="hover:text-cream">
              Términos
            </Link>
            <a
              href="https://unsplash.com"
              target="_blank"
              rel="noreferrer"
              className="hover:text-cream"
            >
              Fotografías vía Unsplash
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

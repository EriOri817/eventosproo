import Link from "next/link";
import {
  ArrowUpRight,
  Instagram,
  Facebook,
  Mail,
  MapPin,
  Phone,
  Sparkles,
} from "lucide-react";
import { navLinks, siteConfig } from "@/config/site";

export function SiteFooter() {
  return (
    <footer className="relative mt-10 overflow-hidden bg-ink text-cream">
      <div className="absolute -left-24 top-10 h-64 w-64 rounded-full bg-coral/20 blur-3xl" />
      <div className="absolute -right-20 bottom-0 h-72 w-72 rounded-full bg-aqua/15 blur-3xl" />
      <div className="relative mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_0.7fr_0.7fr_1fr]">
          <div>
            <Link href="/" className="flex items-center gap-2.5">
              <span className="grid h-10 w-10 place-items-center rounded-2xl bg-coral text-white">
                <Sparkles className="h-5 w-5" strokeWidth={2.2} />
              </span>
              <span className="font-display text-2xl font-bold tracking-[-0.06em]">
                Eventos<span className="text-coral">Pro</span>
              </span>
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-7 text-cream/60">
              Convertimos ideas en experiencias. Paquetes, producción, staff y
              detalles para eventos que se sienten.
            </p>
            <div className="mt-6 flex gap-3">
              <a
                href={siteConfig.social.instagram}
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="grid h-9 w-9 place-items-center rounded-full border border-cream/15 text-cream/70 transition hover:border-coral hover:text-coral"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href={siteConfig.social.facebook}
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="grid h-9 w-9 place-items-center rounded-full border border-cream/15 text-cream/70 transition hover:border-coral hover:text-coral"
              >
                <Facebook className="h-4 w-4" />
              </a>
              <a
                href={`https://wa.me/${siteConfig.whatsapp}`}
                target="_blank"
                rel="noreferrer"
                className="grid h-9 w-9 place-items-center rounded-full border border-cream/15 text-cream/70 transition hover:border-aqua hover:text-aqua"
                aria-label="WhatsApp"
              >
                <Phone className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-cream/40">
              Explora
            </p>
            <ul className="mt-4 space-y-3 text-sm">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex items-center gap-1 text-cream/65 transition hover:text-lemon"
                  >
                    {link.label}
                    <ArrowUpRight className="h-3 w-3" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-cream/40">
              Tu cuenta
            </p>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <Link href="/login" className="text-cream/65 transition hover:text-lemon">
                  Ingresar
                </Link>
              </li>
              <li>
                <Link href="/registro" className="text-cream/65 transition hover:text-lemon">
                  Crear cuenta
                </Link>
              </li>
              <li>
                <Link href="/cuenta/pedidos" className="text-cream/65 transition hover:text-lemon">
                  Mis pedidos
                </Link>
              </li>
              <li>
                <Link href="/cotizador" className="text-cream/65 transition hover:text-lemon">
                  Cotizador
                </Link>
              </li>
              <li>
                <Link href="/admin" className="text-cream/65 transition hover:text-lemon">
                  Panel admin
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-cream/40">
              Hablemos
            </p>
            <ul className="mt-4 space-y-4 text-sm text-cream/65">
              <li className="flex gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-coral" />
                <a href={`tel:${siteConfig.phone.replace(/\s/g, "")}`}>
                  {siteConfig.phone}
                </a>
              </li>
              <li className="flex gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-coral" />
                <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>
              </li>
              <li className="flex gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-coral" />
                <span>{siteConfig.address}</span>
              </li>
            </ul>
            <Link
              href="/contacto"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-cream px-4 py-2.5 text-xs font-bold text-ink transition hover:bg-lemon"
            >
              Cuéntanos tu idea
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-cream/10 pt-6 text-[11px] text-cream/40 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {siteConfig.legalName}. Hecho con
            intención en México.
          </p>
          <div className="flex flex-wrap gap-5">
            <Link href="/aviso-de-privacidad" className="hover:text-cream">
              Aviso de privacidad
            </Link>
            <Link href="/terminos" className="hover:text-cream">
              Términos
            </Link>
            <span>Pagos seguros con Stripe</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

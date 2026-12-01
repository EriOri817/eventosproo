"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  ShoppingBag,
  Sparkles,
  UserRound,
  X,
  ArrowRight,
  LayoutDashboard,
} from "lucide-react";
import { navLinks, siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import { useCart } from "@/lib/cart-store";
import { useUiStore } from "@/lib/ui-store";
import { useCartReady } from "@/components/providers";
import type { SessionUser } from "@/types";

export function SiteHeader({
  user,
  demo,
}: {
  user: SessionUser | null;
  demo: boolean;
}) {
  const pathname = usePathname();
  const cartReady = useCartReady();
  const items = useCart((state) => state.items);
  const openCart = useUiStore((state) => state.openCart);
  const mobileMenuOpen = useUiStore((state) => state.mobileMenuOpen);
  const toggleMobileMenu = useUiStore((state) => state.toggleMobileMenu);
  const closeMobileMenu = useUiStore((state) => state.closeMobileMenu);

  const count = cartReady
    ? items.reduce((sum, item) => sum + item.quantity, 0)
    : 0;

  return (
    <header className="relative z-40">
      <div className="bg-ink px-5 py-2 text-cream sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] sm:text-[11px]">
          <p className="flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-lemon" />
            Cotización sin costo · {siteConfig.coverage}
          </p>
          <div className="flex items-center gap-3">
            {demo ? (
              <span className="rounded-full border border-lemon/40 bg-lemon/15 px-2.5 py-0.5 text-lemon">
                Modo demo
              </span>
            ) : null}
            <a
              href={`https://wa.me/${siteConfig.whatsapp}`}
              target="_blank"
              rel="noreferrer"
              className="text-cream/70 transition hover:text-cream"
            >
              WhatsApp
            </a>
            <span className="text-cream/30">/</span>
            <a
              href={`mailto:${siteConfig.email}`}
              className="text-cream/70 transition hover:text-cream"
            >
              {siteConfig.email}
            </a>
          </div>
        </div>
      </div>

      <div className="sticky top-0 z-40 border-b border-ink/10 bg-cream/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <Link
            href="/"
            onClick={closeMobileMenu}
            className="group flex items-center gap-2.5"
          >
            <span className="relative grid h-10 w-10 place-items-center rounded-2xl bg-coral text-white shadow-[0_8px_20px_rgba(255,90,95,0.28)] transition group-hover:-rotate-6">
              <Sparkles className="h-5 w-5" strokeWidth={2.2} />
              <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-lemon ring-2 ring-cream" />
            </span>
            <span className="font-display text-2xl font-bold tracking-[-0.06em] text-ink">
              Eventos<span className="text-coral">Pro</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            {navLinks.map((link) => {
              const active =
                pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "rounded-full px-3.5 py-2 text-sm font-semibold transition",
                    active
                      ? "bg-ink text-cream"
                      : "text-ink/65 hover:bg-ink/5 hover:text-ink",
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            {user ? (
              <Link
                href={user.role === "admin" ? "/admin" : "/cuenta"}
                className="hidden items-center gap-2 rounded-full border border-ink/10 bg-white/70 px-3 py-2 text-xs font-bold text-ink transition hover:border-ink/30 sm:flex"
              >
                {user.role === "admin" ? (
                  <LayoutDashboard className="h-4 w-4" />
                ) : (
                  <UserRound className="h-4 w-4" />
                )}
                <span className="max-w-24 truncate">{user.name.split(" ")[0]}</span>
              </Link>
            ) : (
              <Link
                href="/login"
                className="hidden items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-ink/70 transition hover:bg-ink/5 hover:text-ink sm:flex"
              >
                <UserRound className="h-4 w-4" />
                Ingresar
              </Link>
            )}

            <button
              type="button"
              onClick={openCart}
              className="relative grid h-10 w-10 place-items-center rounded-full border border-ink/10 bg-white/75 text-ink transition hover:border-ink/30"
              aria-label="Abrir carrito"
            >
              <ShoppingBag className="h-4.5 w-4.5" />
              {count > 0 ? (
                <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-coral px-1 text-[10px] font-bold text-white">
                  {count}
                </span>
              ) : null}
            </button>

            <Link href="/cotizador" className="btn-coral hidden sm:inline-flex">
              Cotizar
              <ArrowRight className="h-4 w-4" />
            </Link>

            <button
              type="button"
              onClick={toggleMobileMenu}
              className="grid h-10 w-10 place-items-center rounded-full border border-ink/10 bg-white/75 text-ink lg:hidden"
              aria-label="Abrir menú"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {mobileMenuOpen ? (
          <div className="border-t border-ink/10 bg-cream px-5 py-4 lg:hidden">
            <nav className="grid gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={closeMobileMenu}
                  className="rounded-2xl px-4 py-3 text-sm font-semibold text-ink/75 transition hover:bg-ink/5 hover:text-ink"
                >
                  {link.label}
                </Link>
              ))}
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Link
                  href={user ? (user.role === "admin" ? "/admin" : "/cuenta") : "/login"}
                  onClick={closeMobileMenu}
                  className="btn-secondary"
                >
                  {user ? "Mi cuenta" : "Ingresar"}
                </Link>
                <Link
                  href="/cotizador"
                  onClick={closeMobileMenu}
                  className="btn-coral"
                >
                  Cotizar
                </Link>
              </div>
            </nav>
          </div>
        ) : null}
      </div>
    </header>
  );
}

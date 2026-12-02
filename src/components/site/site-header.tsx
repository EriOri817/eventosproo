"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  Menu,
  ShoppingBag,
  UserRound,
  X,
} from "lucide-react";
import { navLinks } from "@/config/site";
import { cn } from "@/lib/utils";
import { useCart } from "@/lib/cart-store";
import { useUiStore } from "@/lib/ui-store";
import { useCartReady } from "@/components/providers";
import type { SessionUser } from "@/types";

export function SiteHeader({ user }: { user: SessionUser | null }) {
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
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-cream">
      <div className="page-shell flex h-[72px] items-center justify-between gap-6">
        <Link
          href="/"
          onClick={closeMobileMenu}
          className="flex shrink-0 items-center gap-2.5"
          aria-label="EventosPro, inicio"
        >
          <span className="grid h-8 w-8 place-items-center rounded-md bg-coral font-display text-lg leading-none text-cream">
            E
          </span>
          <span className="font-display text-[26px] leading-none tracking-[-0.03em] text-ink">
            EventosPro
          </span>
        </Link>

        <nav className="hidden items-center gap-7 xl:flex" aria-label="Principal">
          {navLinks.map((link) => {
            const active =
              pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative py-1 text-[15px] font-medium transition",
                  active ? "text-ink" : "text-muted hover:text-ink",
                )}
              >
                {link.label}
                {active ? (
                  <span className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-coral" />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href={user ? (user.role === "admin" ? "/admin" : "/cuenta") : "/login"}
            className="hidden items-center gap-1.5 text-[14px] font-medium text-muted transition hover:text-ink sm:flex"
          >
            <UserRound className="h-4 w-4" />
            {user ? user.name.split(" ")[0] : "Ingresar"}
          </Link>

          <button
            type="button"
            onClick={openCart}
            className="relative grid h-11 w-11 place-items-center rounded-lg border border-ink/15 text-ink transition hover:border-ink/35"
            aria-label="Abrir carrito"
          >
            <ShoppingBag className="h-4 w-4" />
            {count > 0 ? (
              <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-coral px-1 text-[10px] font-semibold text-cream">
                {count}
              </span>
            ) : null}
          </button>

          <Link href="/cotizador" className="btn-primary hidden sm:inline-flex">
            Cotizar evento
          </Link>

          <button
            type="button"
            onClick={toggleMobileMenu}
            className="grid h-11 w-11 place-items-center rounded-lg border border-ink/15 text-ink xl:hidden"
            aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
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
        <div className="fixed inset-x-0 bottom-0 top-[72px] z-50 overflow-y-auto border-t border-ink/10 bg-cream px-5 py-8 xl:hidden">
          <nav className="mx-auto flex max-w-md flex-col" aria-label="Menú móvil">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={closeMobileMenu}
                className="border-b border-ink/10 py-4 font-display text-3xl tracking-[-0.02em] text-ink"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href={user ? (user.role === "admin" ? "/admin" : "/cuenta") : "/login"}
              onClick={closeMobileMenu}
              className="border-b border-ink/10 py-4 text-base font-medium text-muted"
            >
              {user ? "Mi cuenta" : "Ingresar"}
            </Link>
            <Link
              href="/cotizador"
              onClick={closeMobileMenu}
              className="btn-primary mt-6 w-full"
            >
              Cotizar evento
              <ArrowRight className="h-4 w-4" />
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
  );
}

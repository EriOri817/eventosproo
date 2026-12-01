"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const links = [
  { href: "/cuenta", label: "Resumen" },
  { href: "/cuenta/pedidos", label: "Mis pedidos" },
  { href: "/cuenta/cotizaciones", label: "Cotizaciones" },
  { href: "/cuenta/facturas", label: "Facturas" },
  { href: "/cuenta/perfil", label: "Mi perfil" },
];

export function AccountNav() {
  const pathname = usePathname();
  return (
    <nav className="flex gap-1 overflow-x-auto lg:flex-col">
      {links.map((link) => {
        const active =
          pathname === link.href ||
          (link.href !== "/cuenta" && pathname.startsWith(link.href));
        return (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              "shrink-0 rounded-xl px-3 py-2 text-xs font-semibold transition",
              active
                ? "bg-ink text-cream"
                : "text-muted hover:bg-ink/5 hover:text-ink",
            )}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}

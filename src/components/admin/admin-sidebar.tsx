"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles } from "lucide-react";
import { adminNav } from "@/config/site";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-64 shrink-0 flex-col bg-ink px-4 py-5 text-cream lg:flex">
      <Link href="/admin" className="flex items-center gap-2.5 px-2">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-coral text-white">
          <Sparkles className="h-4 w-4" />
        </span>
        <div>
          <p className="font-display text-lg leading-none font-bold tracking-[-0.05em]">
            Eventos<span className="text-coral">Pro</span>
          </p>
          <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.18em] text-cream/35">
            Administración
          </p>
        </div>
      </Link>

      <nav className="mt-7 flex-1 space-y-0.5 overflow-y-auto">
        {adminNav.map((item) => {
          const active =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold transition",
                active
                  ? "bg-cream text-ink"
                  : "text-cream/55 hover:bg-cream/10 hover:text-cream",
              )}
            >
              <Icon name={item.icon} className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-4 rounded-2xl border border-cream/10 bg-cream/5 p-3">
        <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-lemon">
          EventosPro
        </p>
        <p className="mt-1 text-[11px] leading-5 text-cream/55">
          ERP conectado a Odoo. Ventas, CRM, inventario y facturación.
        </p>
        <Link
          href="/"
          className="mt-2 inline-flex text-[11px] font-bold text-coral hover:text-lemon"
        >
          Ver sitio →
        </Link>
      </div>
    </aside>
  );
}

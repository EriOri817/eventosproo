import Link from "next/link";
import { ExternalLink, Menu, Sparkles } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { isDemoMode } from "@/lib/env";
import { getInitials, todayISO } from "@/lib/utils";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { LogoutButton } from "@/components/account/logout-button";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireAdmin();
  const demo = isDemoMode();

  return (
    <div className="admin-shell flex min-h-screen">
      <AdminSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-ink/10 bg-[#f6f1ec]/90 backdrop-blur-xl">
          <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3">
              <Link href="/admin" className="grid h-9 w-9 place-items-center rounded-xl bg-ink text-cream lg:hidden">
                <Sparkles className="h-4 w-4" />
              </Link>
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-muted">
                  Panel administrativo
                </p>
                <p className="text-sm font-bold text-ink">
                  {new Intl.DateTimeFormat("es-MX", {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                  }).format(new Date(`${todayISO()}T12:00:00`))}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {demo ? (
                <span className="hidden rounded-full bg-lemon/40 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-ink sm:inline-flex">
                  Modo demo
                </span>
              ) : (
                <span className="hidden rounded-full bg-aqua/10 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-[#00776e] sm:inline-flex">
                  Odoo conectado
                </span>
              )}
              <Link
                href="/"
                className="hidden items-center gap-1 rounded-full border border-ink/10 bg-white px-3 py-1.5 text-[10px] font-bold text-ink/70 sm:flex"
              >
                Ver sitio
                <ExternalLink className="h-3 w-3" />
              </Link>
              <div className="flex items-center gap-2 rounded-full border border-ink/10 bg-white px-2 py-1">
                <span className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-coral to-magenta text-[10px] font-bold text-white">
                  {getInitials(session.name)}
                </span>
                <div className="hidden pr-1 sm:block">
                  <p className="max-w-28 truncate text-[10px] font-bold leading-tight">
                    {session.name}
                  </p>
                  <p className="text-[9px] text-muted">Administrador</p>
                </div>
              </div>
            </div>
          </div>
          <div className="flex gap-1 overflow-x-auto border-t border-ink/5 px-4 py-2 lg:hidden">
            <Link
              href="/admin"
              className="flex shrink-0 items-center gap-1 rounded-full border border-ink/10 bg-white px-3 py-1.5 text-[10px] font-bold"
            >
              <Menu className="h-3 w-3" />
              Menú
            </Link>
            <Link
              href="/admin/pedidos"
              className="shrink-0 rounded-full border border-ink/10 bg-white px-3 py-1.5 text-[10px] font-bold"
            >
              Pedidos
            </Link>
            <Link
              href="/admin/crm"
              className="shrink-0 rounded-full border border-ink/10 bg-white px-3 py-1.5 text-[10px] font-bold"
            >
              CRM
            </Link>
            <Link
              href="/admin/inventario"
              className="shrink-0 rounded-full border border-ink/10 bg-white px-3 py-1.5 text-[10px] font-bold"
            >
              Inventario
            </Link>
            <Link
              href="/admin/integraciones"
              className="shrink-0 rounded-full border border-ink/10 bg-white px-3 py-1.5 text-[10px] font-bold"
            >
              Integraciones
            </Link>
            <div className="ml-auto shrink-0">
              <LogoutButton />
            </div>
          </div>
        </header>
        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

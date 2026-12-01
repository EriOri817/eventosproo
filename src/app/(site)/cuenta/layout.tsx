import Link from "next/link";
import { LayoutDashboard } from "lucide-react";
import { requireSession } from "@/lib/auth";
import { getInitials } from "@/lib/utils";
import { AccountNav } from "@/components/account/account-nav";
import { LogoutButton } from "@/components/account/logout-button";

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireSession("/cuenta");

  return (
    <section className="section-space">
      <div className="page-shell grid gap-6 lg:grid-cols-[250px_1fr] lg:items-start">
        <aside className="rounded-3xl border border-ink/10 bg-white p-5 shadow-sm lg:sticky lg:top-28">
          <div className="flex items-center gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-coral to-magenta text-sm font-bold text-white">
              {getInitials(session.name)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold">{session.name}</p>
              <p className="truncate text-[11px] text-muted">{session.email}</p>
            </div>
          </div>
          {session.demo ? (
            <span className="mt-3 inline-flex rounded-full bg-lemon/35 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-ink">
              Cuenta demo
            </span>
          ) : null}
          <div className="mt-5">
            <AccountNav />
          </div>
          <div className="mt-5 border-t border-ink/10 pt-3">
            {session.role === "admin" ? (
              <Link
                href="/admin"
                className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-coral transition hover:bg-coral/5"
              >
                <LayoutDashboard className="h-4 w-4" />
                Ir al panel admin
              </Link>
            ) : null}
            <LogoutButton />
          </div>
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </section>
  );
}

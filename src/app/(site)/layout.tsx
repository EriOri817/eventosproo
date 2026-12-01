import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { getSession } from "@/lib/auth";
import { isDemoMode } from "@/lib/env";

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, demo] = await Promise.all([getSession(), Promise.resolve(isDemoMode())]);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader user={user} demo={demo} />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <CartDrawer />
    </div>
  );
}

import type { Metadata } from "next";
import { CircleDollarSign, MapPin, Percent, Settings2, Truck } from "lucide-react";
import { siteConfig } from "@/config/site";
import {
  getAdminEmails,
  getOdooConfig,
  getPricingConfig,
  getSiteUrl,
  hasOdoo,
  hasStripe,
  isDemoMode,
} from "@/lib/env";

export const metadata: Metadata = {
  title: "Configuración",
};

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const pricing = getPricingConfig();
  const odoo = getOdooConfig();

  return (
    <div>
      <div>
        <p className="eyebrow">Configuración</p>
        <h1 className="mt-1 font-display text-4xl font-semibold tracking-[-0.045em]">
          Reglas del negocio.
        </h1>
        <p className="mt-1 text-sm text-muted">
          Datos generales, impuestos, anticipos y cobertura.
        </p>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <div className="admin-card">
          <div className="flex items-center gap-2">
            <Settings2 className="h-5 w-5 text-coral" />
            <h2 className="font-display text-2xl font-semibold">Marca y contacto</h2>
          </div>
          <div className="mt-4 space-y-2 text-xs">
            {[
              ["Nombre", siteConfig.name],
              ["Razón social", siteConfig.legalName],
              ["Correo", siteConfig.email],
              ["Teléfono", siteConfig.phone],
              ["WhatsApp", siteConfig.whatsapp],
              ["Dirección", siteConfig.address],
              ["Cobertura", siteConfig.coverage],
              ["Sitio", getSiteUrl()],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-3 rounded-xl bg-[#faf7f3] px-3 py-2">
                <span className="text-muted">{label}</span>
                <span className="text-right font-semibold">{value}</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[10px] text-muted">
            Para editar estos datos, actualiza <code>src/config/site.ts</code> y
            las variables <code>NEXT_PUBLIC_*</code>.
          </p>
        </div>

        <div className="admin-card">
          <div className="flex items-center gap-2">
            <CircleDollarSign className="h-5 w-5 text-coral" />
            <h2 className="font-display text-2xl font-semibold">Precios y pagos</h2>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {[
              { icon: <Percent className="h-4 w-4" />, label: "IVA", value: `${Math.round(pricing.taxRate * 100)}%` },
              { icon: <CircleDollarSign className="h-4 w-4" />, label: "Anticipo", value: `${pricing.depositPercent}%` },
              { icon: <Truck className="h-4 w-4" />, label: "Moneda", value: "MXN" },
              { icon: <MapPin className="h-4 w-4" />, label: "Cobertura", value: "CDMX + EDOMEX" },
            ].map((item) => (
              <div key={item.label} className="rounded-xl bg-[#faf7f3] p-3">
                <span className="text-coral">{item.icon}</span>
                <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.12em] text-muted">
                  {item.label}
                </p>
                <p className="font-display text-xl font-semibold">{item.value}</p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[10px] text-muted">
            Configurables con <code>TAX_RATE</code> y{" "}
            <code>DEPOSIT_PERCENT</code> en Vercel.
          </p>
        </div>
      </div>

      <div className="mt-5 admin-card">
        <h2 className="font-display text-2xl font-semibold">Estado del entorno</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Modo", value: isDemoMode() ? "Demo" : "Producción", ok: !isDemoMode() },
            { label: "Odoo", value: hasOdoo() ? odoo?.db ?? "Conectado" : "No configurado", ok: hasOdoo() },
            { label: "Stripe", value: hasStripe() ? "Configurado" : "No configurado", ok: hasStripe() },
            { label: "Administradores", value: getAdminEmails().length, ok: getAdminEmails().length > 0 },
          ].map((item) => (
            <div key={item.label} className="rounded-xl bg-[#faf7f3] p-3">
              <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-muted">
                {item.label}
              </p>
              <p className="mt-1 text-sm font-bold">{item.value}</p>
              <span
                className={`mt-2 inline-block h-2 w-2 rounded-full ${
                  item.ok ? "bg-emerald-500" : "bg-lemon"
                }`}
              />
            </div>
          ))}
        </div>
        <div className="mt-4 rounded-xl bg-lemon/20 px-3 py-2 text-[10px] leading-5 text-ink/65">
          En producción, configura las variables en Vercel y verifica la
          conexión desde <strong>Integraciones</strong>. No subas claves al
          repositorio.
        </div>
      </div>
    </div>
  );
}

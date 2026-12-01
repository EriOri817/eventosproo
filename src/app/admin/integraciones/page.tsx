import type { Metadata } from "next";
import {
  Check,
  Copy,
  ExternalLink,
  Globe2,
  KeyRound,
  LockKeyhole,
  PlugZap,
  ShieldCheck,
  Webhook,
  X,
} from "lucide-react";
import {
  getIntegrationConfig,
  getOdooConfig,
  getSiteUrl,
  getStripeConfig,
  hasStripe,
  isDemoMode,
} from "@/lib/env";
import { getOdooHealth } from "@/lib/odoo/client";
import { maskSecret } from "@/lib/utils";
import { OdooHealthCard } from "@/components/admin/odoo-health-card";

export const metadata: Metadata = {
  title: "Integraciones",
};

export const dynamic = "force-dynamic";

export default async function AdminIntegrationsPage() {
  const odoo = getOdooConfig();
  const stripe = getStripeConfig();
  const integration = getIntegrationConfig();
  const siteUrl = getSiteUrl();
  const health = odoo ? await getOdooHealth() : null;
  const stripeMode = stripe?.secretKey.includes("_test")
    ? "Test"
    : stripe
      ? "Live"
      : "No configurado";

  const endpoints = [
    { method: "GET", path: "/api/health", description: "Estado general del sitio" },
    { method: "GET", path: "/api/odoo/health", description: "Latencia y conexión Odoo" },
    { method: "GET", path: "/api/v1/catalog", description: "Catálogo para integraciones" },
    { method: "GET", path: "/api/v1/availability?sku=...", description: "Disponibilidad por SKU" },
    { method: "POST", path: "/api/v1/leads", description: "Crear lead en Odoo CRM" },
    { method: "GET", path: "/api/v1/orders/:ref", description: "Consultar pedido" },
    { method: "POST", path: "/api/webhooks/stripe", description: "Webhook de pagos Stripe" },
    { method: "POST", path: "/api/integrations/odoo/webhook", description: "Webhook desde Odoo" },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Integraciones</p>
          <h1 className="mt-1 font-display text-4xl font-semibold tracking-[-0.045em]">
            Conecta tu operación.
          </h1>
          <p className="mt-1 text-sm text-muted">
            Odoo, Stripe y APIs para integraciones externas.
          </p>
        </div>
        <span className="rounded-full bg-ink px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-cream">
          {isDemoMode() ? "Modo demo" : "Modo producción"}
        </span>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <OdooHealthCard initial={health} />
        <div className="admin-card">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
                Pagos
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold">Stripe</h2>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-[9px] font-bold uppercase tracking-[0.12em] ${
                hasStripe()
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {stripeMode}
            </span>
          </div>
          <div className="mt-4 space-y-2 text-xs">
            <div className="flex items-center justify-between rounded-xl bg-[#faf7f3] px-3 py-2">
              <span className="text-muted">Secret key</span>
              <span className="font-mono text-[10px]">{maskSecret(stripe?.secretKey)}</span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-[#faf7f3] px-3 py-2">
              <span className="text-muted">Webhook secret</span>
              <span className="font-mono text-[10px]">
                {stripe?.webhookSecret ? "Configurado" : "Pendiente"}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-[#faf7f3] px-3 py-2">
              <span className="text-muted">Moneda</span>
              <span className="font-bold uppercase">{stripe?.currency ?? "mxn"}</span>
            </div>
          </div>
          <div className="mt-3 rounded-xl bg-lemon/20 px-3 py-2 text-[10px] leading-5 text-ink/65">
            <p className="font-bold text-ink">Webhook requerido</p>
            <p className="mt-0.5 break-all font-mono">
              {siteUrl}/api/webhooks/stripe
            </p>
            <p className="mt-1">
              Configúralo en Stripe Dashboard → Developers → Webhooks. Eventos:
              checkout.session.completed y async_payment_succeeded.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="admin-card">
          <div className="flex items-center gap-2">
            <PlugZap className="h-5 w-5 text-coral" />
            <h2 className="font-display text-2xl font-semibold">
              Variables de entorno
            </h2>
          </div>
          <div className="mt-3 space-y-2">
            {[
              { label: "ODOO_URL", value: odoo?.url ?? "", ok: Boolean(odoo?.url), secret: false },
              { label: "ODOO_DB", value: odoo?.db ?? "", ok: Boolean(odoo?.db), secret: false },
              { label: "ODOO_API_KEY", value: odoo?.apiKey ?? "", ok: Boolean(odoo?.apiKey), secret: true },
              { label: "STRIPE_SECRET_KEY", value: stripe?.secretKey ?? "", ok: Boolean(stripe?.secretKey), secret: true },
              { label: "STRIPE_WEBHOOK_SECRET", value: stripe?.webhookSecret ?? "", ok: Boolean(stripe?.webhookSecret), secret: true },
              { label: "INTEGRATION_API_KEY", value: integration.apiKey, ok: Boolean(integration.apiKey), secret: true },
              { label: "ODOO_WEBHOOK_SECRET", value: integration.odooWebhookSecret, ok: Boolean(integration.odooWebhookSecret), secret: true },
            ].map((variable) => (
              <div
                key={variable.label}
                className="flex items-center justify-between gap-2 rounded-xl bg-[#faf7f3] px-3 py-2"
              >
                <span className="flex items-center gap-1.5 text-[10px] font-mono text-ink/70">
                  {variable.secret ? (
                    <LockKeyhole className="h-3 w-3" />
                  ) : (
                    <Globe2 className="h-3 w-3" />
                  )}
                  {variable.label}
                </span>
                <span className="flex items-center gap-1.5 text-[10px]">
                  <span className="max-w-36 truncate font-mono text-muted">
                    {variable.secret
                      ? maskSecret(variable.value)
                      : variable.value || "No configurado"}
                  </span>
                  {variable.ok ? (
                    <Check className="h-3 w-3 text-emerald-600" />
                  ) : (
                    <X className="h-3 w-3 text-red-500" />
                  )}
                </span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[10px] leading-5 text-muted">
            Las claves se guardan en Vercel como variables sensibles y nunca se
            muestran completas en el panel. Los valores reales no están en el
            repositorio.
          </p>
        </div>

        <div className="space-y-5">
          <div className="admin-card">
            <div className="flex items-center gap-2">
              <Webhook className="h-5 w-5 text-aqua" />
              <h2 className="font-display text-2xl font-semibold">APIs de EventosPro</h2>
            </div>
            <div className="mt-3 space-y-1.5">
              {endpoints.map((endpoint) => (
                <div
                  key={`${endpoint.method}-${endpoint.path}`}
                  className="rounded-xl bg-[#faf7f3] px-3 py-2"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded px-1.5 py-0.5 text-[8px] font-bold ${
                        endpoint.method === "GET"
                          ? "bg-aqua/15 text-[#00776e]"
                          : "bg-coral/10 text-coral"
                      }`}
                    >
                      {endpoint.method}
                    </span>
                    <code className="truncate text-[10px] font-semibold">
                      {endpoint.path}
                    </code>
                  </div>
                  <p className="mt-0.5 text-[9px] text-muted">
                    {endpoint.description}
                  </p>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[10px] leading-5 text-muted">
              Autenticación: <code>Authorization: Bearer INTEGRATION_API_KEY</code>.
              CORS permitido: {integration.allowedOrigins.join(", ")}.
            </p>
          </div>

          <div className="admin-card">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-emerald-600" />
              <h2 className="font-display text-2xl font-semibold">Buenas prácticas</h2>
            </div>
            <ul className="mt-3 space-y-2 text-[11px] leading-5 text-muted">
              <li className="flex gap-2">
                <KeyRound className="mt-0.5 h-3.5 w-3.5 shrink-0 text-coral" />
                Usa API keys restringidas de Odoo y Stripe con permisos mínimos.
              </li>
              <li className="flex gap-2">
                <Webhook className="mt-0.5 h-3.5 w-3.5 shrink-0 text-coral" />
                Verifica siempre las firmas de webhooks antes de procesar.
              </li>
              <li className="flex gap-2">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-coral" />
                Rota las API keys de Odoo (máximo 3 meses) y las de Stripe si hay
                cambios de personal.
              </li>
              <li className="flex gap-2">
                <Copy className="mt-0.5 h-3.5 w-3.5 shrink-0 text-coral" />
                Para Odoo Online, el plan Custom es obligatorio para API externa.
              </li>
            </ul>
            <a
              href="https://www.odoo.com/documentation/19.0/developer/reference/external_api.html"
              target="_blank"
              rel="noreferrer"
              className="btn-secondary btn-small mt-3"
            >
              Documentación Odoo
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>

      <div className="mt-5 rounded-2xl border border-lemon/50 bg-lemon/20 p-4 text-[11px] leading-5 text-ink/70">
        <p className="font-bold text-ink">Nota sobre puertos</p>
        <p className="mt-1">
          Vercel publica el sitio y las APIs por HTTPS (443); no abre puertos
          entrantes. Odoo Online ya es accesible por HTTPS. Si usas Odoo
          autoalojado, publícalo detrás de un proxy HTTPS y no expongas 8069/8072
          directamente a Internet.
        </p>
      </div>
    </div>
  );
}

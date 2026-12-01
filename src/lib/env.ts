import "server-only";

import { siteConfig } from "@/config/site";

export type OdooConfig = {
  url: string;
  db: string;
  apiKey: string;
  mode: "json2" | "jsonrpc";
  apiUser?: string;
  timeoutMs: number;
  ivaTaxId?: number;
};

export type StripeConfig = {
  secretKey: string;
  webhookSecret?: string;
  currency: string;
};

export function getOdooConfig(): OdooConfig | null {
  const url = process.env.ODOO_URL?.trim().replace(/\/$/, "");
  const db = process.env.ODOO_DB?.trim();
  const apiKey = process.env.ODOO_API_KEY?.trim();

  if (!url || !db || !apiKey) return null;

  return {
    url,
    db,
    apiKey,
    mode: process.env.ODOO_API_MODE === "jsonrpc" ? "jsonrpc" : "json2",
    apiUser: process.env.ODOO_API_USER?.trim() || undefined,
    timeoutMs: Number(process.env.ODOO_TIMEOUT_MS) || 12_000,
    ivaTaxId: process.env.ODOO_IVA_TAX_ID
      ? Number(process.env.ODOO_IVA_TAX_ID)
      : undefined,
  };
}

export function isDemoMode() {
  if (process.env.DEMO_MODE === "true") return true;
  if (process.env.DEMO_MODE === "false") return false;
  return !getOdooConfig();
}

export function getStripeConfig(): StripeConfig | null {
  const secretKey = process.env.STRIPE_SECRET_KEY?.trim();
  if (!secretKey) return null;
  return {
    secretKey,
    webhookSecret: process.env.STRIPE_WEBHOOK_SECRET?.trim() || undefined,
    currency: process.env.STRIPE_CURRENCY?.trim() || "mxn",
  };
}

export function getPricingConfig() {
  const taxRate = Number(process.env.TAX_RATE);
  const depositPercent = Number(process.env.DEPOSIT_PERCENT);
  return {
    taxRate:
      Number.isFinite(taxRate) && taxRate > 0 ? taxRate : siteConfig.taxRate,
    depositPercent:
      Number.isFinite(depositPercent) && depositPercent > 0
        ? depositPercent
        : siteConfig.depositPercent,
    currency: "MXN" as const,
  };
}

export function getSiteUrl() {
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
    "http://localhost:3000"
  );
}

export function getAuthSecret() {
  return (
    process.env.AUTH_SECRET ||
    "eventospro-development-secret-change-this-before-production"
  );
}

export function getAdminEmails() {
  return (process.env.ADMIN_EMAILS ?? "admin@eventospro.mx")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

export function getIntegrationConfig() {
  return {
    apiKey: process.env.INTEGRATION_API_KEY?.trim() || "",
    allowedOrigins: (
      process.env.INTEGRATION_ALLOWED_ORIGINS ??
      "http://localhost:3000"
    )
      .split(",")
      .map((origin) => origin.trim())
      .filter(Boolean),
    odooWebhookSecret: process.env.ODOO_WEBHOOK_SECRET?.trim() || "",
  };
}

export function hasOdoo() {
  return Boolean(getOdooConfig());
}

export function hasStripe() {
  return Boolean(getStripeConfig());
}

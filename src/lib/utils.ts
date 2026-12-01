import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type {
  CartItem,
  CatalogItem,
  OrderItem,
  PricingConfig,
  Totals,
} from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value: number) {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatCurrencyDetailed(value: number) {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatDate(value: string | Date | undefined | null) {
  if (!value) return "Por definir";
  const date = typeof value === "string" ? new Date(`${value}T12:00:00`) : value;
  if (Number.isNaN(date.getTime())) return "Por definir";
  return new Intl.DateTimeFormat("es-MX", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function formatDateShort(value: string | Date | undefined | null) {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(`${value}T12:00:00`) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatDateTime(value: string | Date | undefined | null) {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function todayISO() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  return new Date(now.getTime() - offset * 60_000).toISOString().slice(0, 10);
}

export function addDaysISO(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60_000).toISOString().slice(0, 10);
}

export function lineTotal(
  item: Pick<CartItem, "unitPrice" | "quantity" | "hours" | "kind">,
) {
  const hours = item.kind === "staff" ? Math.max(1, item.hours ?? 4) : 1;
  return Math.round(item.unitPrice * item.quantity * hours);
}

export function cartSubtotal(items: CartItem[]) {
  return items.reduce((sum, item) => sum + lineTotal(item), 0);
}

export function calculateTotals(
  subtotal: number,
  config: PricingConfig = {
    taxRate: 0.16,
    depositPercent: 50,
    currency: "MXN",
  },
): Totals {
  const tax = Math.round(subtotal * config.taxRate);
  const total = subtotal + tax;
  const deposit = Math.round(total * (config.depositPercent / 100));
  return {
    subtotal,
    tax,
    total,
    deposit,
    balance: total - deposit,
  };
}

export function toOrderItems(items: CartItem[]): OrderItem[] {
  return items.map((item) => ({
    sku: item.sku,
    name: item.name,
    kind: item.kind,
    unitPrice: item.unitPrice,
    quantity: item.quantity,
    hours: item.kind === "staff" ? item.hours ?? 4 : undefined,
    total: lineTotal(item),
  }));
}

export function itemHref(item: Pick<CatalogItem, "slug">) {
  return `/catalogo/${item.slug}`;
}

export function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

export function maskSecret(value: string | undefined) {
  if (!value) return "No configurado";
  if (value.length <= 8) return "••••••••";
  return `${value.slice(0, 4)}••••${value.slice(-4)}`;
}

export function generateOrderRef() {
  const now = new Date();
  const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
  const random = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `EP-${stamp}-${random}`;
}

export function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

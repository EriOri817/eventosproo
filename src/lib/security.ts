import "server-only";

import { createHmac, timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { getIntegrationConfig } from "@/lib/env";

type Bucket = { count: number; resetAt: number };

declare global {
  var __eventosproRateBuckets: Map<string, Bucket> | undefined;
}

function buckets() {
  if (!globalThis.__eventosproRateBuckets) {
    globalThis.__eventosproRateBuckets = new Map();
  }
  return globalThis.__eventosproRateBuckets;
}

export function checkRateLimit(
  key: string,
  limit = 20,
  windowMs = 60_000,
) {
  const store = buckets();
  const now = Date.now();
  const current = store.get(key);
  if (!current || current.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, remaining: limit - 1, resetAt: now + windowMs };
  }
  if (current.count >= limit) {
    return { ok: false, remaining: 0, resetAt: current.resetAt };
  }
  current.count += 1;
  return {
    ok: true,
    remaining: limit - current.count,
    resetAt: current.resetAt,
  };
}

export function getClientIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() ?? "unknown";
  return request.headers.get("x-real-ip") ?? "unknown";
}

export function checkOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    const originUrl = new URL(origin);
    const requestUrl = new URL(request.url);
    const forwardedHost = request.headers.get("x-forwarded-host");
    const host = forwardedHost ?? requestUrl.host;
    return originUrl.host === host;
  } catch {
    return false;
  }
}

export function jsonError(
  message: string,
  status = 400,
  extra?: Record<string, unknown>,
) {
  return NextResponse.json({ error: message, ...extra }, { status });
}

export function verifyHmac(
  payload: string,
  signature: string | null,
  secret: string,
) {
  if (!signature || !secret) return false;
  const expected = createHmac("sha256", secret).update(payload).digest("hex");
  const received = signature.replace(/^sha256=/, "").trim();
  if (expected.length !== received.length) return false;
  try {
    return timingSafeEqual(Buffer.from(expected), Buffer.from(received));
  } catch {
    return false;
  }
}

export function requireIntegrationAuth(request: Request) {
  const config = getIntegrationConfig();
  const header = request.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  if (!config.apiKey || !token) return false;
  if (config.apiKey.length !== token.length) return false;
  return timingSafeEqual(Buffer.from(config.apiKey), Buffer.from(token));
}

export function corsHeaders(request: Request) {
  const config = getIntegrationConfig();
  const origin = request.headers.get("origin") ?? "";
  const allowed = config.allowedOrigins.includes(origin);
  return {
    "Access-Control-Allow-Origin": allowed ? origin : "null",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers":
      "Content-Type, Authorization, X-EventosPro-Signature",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

export function stripHtml(value: string) {
  return value.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
}

export function isValidDateString(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));
}

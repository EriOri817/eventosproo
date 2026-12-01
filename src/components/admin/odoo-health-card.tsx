"use client";

import { useState } from "react";
import { Check, Loader2, RefreshCw, X } from "lucide-react";

type Health = {
  ok: boolean;
  configured?: boolean;
  mode?: string;
  latencyMs?: number;
  version?: string;
  database?: string;
  company?: string | null;
  error?: string;
  message?: string;
};

export function OdooHealthCard({ initial }: { initial: Health | null }) {
  const [health, setHealth] = useState<Health | null>(initial);
  const [loading, setLoading] = useState(false);

  async function test() {
    setLoading(true);
    try {
      const response = await fetch("/api/odoo/health", { cache: "no-store" });
      setHealth((await response.json()) as Health);
    } catch {
      setHealth({ ok: false, error: "No se pudo contactar al endpoint." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="admin-card">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
            Conexión
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold">Odoo ERP</h2>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-[9px] font-bold uppercase tracking-[0.12em] ${
            health?.ok
              ? "bg-emerald-100 text-emerald-700"
              : "bg-red-50 text-red-700"
          }`}
        >
          {health?.ok ? "Conectado" : "Sin conexión"}
        </span>
      </div>

      <div className="mt-4 space-y-2 text-xs">
        <div className="flex items-center justify-between gap-3 rounded-xl bg-[#faf7f3] px-3 py-2">
          <span className="text-muted">Estado</span>
          <span className="flex items-center gap-1 font-bold">
            {health?.ok ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" /> OK
              </>
            ) : (
              <>
                <X className="h-3.5 w-3.5 text-red-600" /> Error
              </>
            )}
          </span>
        </div>
        {health?.version ? (
          <div className="flex justify-between rounded-xl bg-[#faf7f3] px-3 py-2">
            <span className="text-muted">Versión</span>
            <span className="font-bold">{health.version}</span>
          </div>
        ) : null}
        {health?.company ? (
          <div className="flex justify-between rounded-xl bg-[#faf7f3] px-3 py-2">
            <span className="text-muted">Compañía</span>
            <span className="font-bold">{health.company}</span>
          </div>
        ) : null}
        {health?.latencyMs ? (
          <div className="flex justify-between rounded-xl bg-[#faf7f3] px-3 py-2">
            <span className="text-muted">Latencia</span>
            <span className="font-bold">{health.latencyMs} ms</span>
          </div>
        ) : null}
        {health?.error || health?.message ? (
          <p className="rounded-xl bg-red-50 px-3 py-2 text-[10px] leading-5 text-red-700">
            {health.error || health.message}
          </p>
        ) : null}
      </div>

      <button
        type="button"
        onClick={test}
        disabled={loading}
        className="btn-secondary btn-small mt-3 w-full"
      >
        {loading ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <RefreshCw className="h-3.5 w-3.5" />
        )}
        {loading ? "Probando..." : "Probar conexión"}
      </button>
    </div>
  );
}

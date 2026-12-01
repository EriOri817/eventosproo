"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="grid min-h-screen place-items-center bg-cream px-6">
      <div className="max-w-lg text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-lemon text-ink">
          <AlertTriangle className="h-8 w-8" />
        </span>
        <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-magenta">
          Algo salió mal
        </p>
        <h1 className="mt-2 font-display text-4xl font-semibold tracking-[-0.05em]">
          No pudimos cargar esta sección.
        </h1>
        <p className="mt-3 text-sm leading-7 text-muted">
          Puede ser un problema temporal de Odoo, Stripe o de la conexión.
          Intenta de nuevo.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={reset} className="btn-primary">
            <RotateCcw className="h-4 w-4" />
            Reintentar
          </button>
          <Link href="/" className="btn-secondary">
            Ir al inicio
          </Link>
        </div>
      </div>
    </main>
  );
}

import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-cream px-6">
      <div className="max-w-lg text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-coral text-white shadow-lg">
          <Sparkles className="h-8 w-8" />
        </span>
        <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-magenta">
          Error 404
        </p>
        <h1 className="mt-2 font-display text-5xl font-semibold tracking-[-0.05em]">
          Esta página no llegó a la fiesta.
        </h1>
        <p className="mt-3 text-sm leading-7 text-muted">
          La ruta que buscas no existe o cambió. Vuelve al inicio y sigue
          explorando.
        </p>
        <Link href="/" className="btn-primary mt-6">
          <ArrowLeft className="h-4 w-4" />
          Volver al inicio
        </Link>
      </div>
    </main>
  );
}

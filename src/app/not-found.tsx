import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-cream px-6">
      <div className="max-w-lg text-center">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-md bg-coral font-display text-2xl text-cream">
          E
        </span>
        <p className="mt-6 text-sm text-muted">Error 404</p>
        <h1 className="mt-2 font-display text-5xl leading-tight">
          Página no encontrada.
        </h1>
        <p className="mt-3 text-base leading-7 text-muted">
          La dirección que buscas no existe o cambió. Vuelve al inicio para
          continuar.
        </p>
        <Link href="/" className="btn-primary mt-6">
          <ArrowLeft className="h-4 w-4" />
          Volver al inicio
        </Link>
      </div>
    </main>
  );
}

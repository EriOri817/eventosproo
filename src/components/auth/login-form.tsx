"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import { toast } from "sonner";

export function LoginForm({ next, demo }: { next?: string; demo: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState(demo ? "cliente@eventospro.mx" : "");
  const [password, setPassword] = useState(demo ? "Demo1234!" : "");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, next }),
      });
      const payload = (await response.json()) as {
        redirect?: string;
        error?: string;
      };
      if (!response.ok) throw new Error(payload.error || "No se pudo ingresar.");
      toast.success("Bienvenido de vuelta.");
      router.push(payload.redirect || "/cuenta");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "No se pudo ingresar.",
      );
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <label>
        <span className="label">Correo electrónico</span>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            className="input pl-11"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="tu@correo.com"
            autoComplete="email"
            required
          />
        </div>
      </label>
      <label>
        <span className="label">Contraseña</span>
        <div className="relative">
          <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            className="input px-11"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="••••••••"
            autoComplete="current-password"
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink"
            aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </label>

      {demo ? (
        <div className="rounded-2xl border border-lemon/50 bg-lemon/20 p-3 text-[11px] leading-5 text-ink/65">
          <p className="font-bold text-ink">Cuentas demo</p>
          <button
            type="button"
            onClick={() => {
              setEmail("cliente@eventospro.mx");
              setPassword("Demo1234!");
            }}
            className="mt-1 block text-left hover:text-ink"
          >
            Cliente: cliente@eventospro.mx / Demo1234!
          </button>
          <button
            type="button"
            onClick={() => {
              setEmail("admin@eventospro.mx");
              setPassword("Admin1234!");
            }}
            className="block text-left hover:text-ink"
          >
            Admin: admin@eventospro.mx / Admin1234!
          </button>
        </div>
      ) : null}

      <button type="submit" className="btn-primary w-full" disabled={loading}>
        {loading ? "Ingresando..." : "Ingresar"}
        <ArrowRight className="h-4 w-4" />
      </button>

      <p className="text-center text-xs text-muted">
        ¿No tienes cuenta?{" "}
        <Link href="/registro" className="font-bold text-ink underline">
          Crear cuenta
        </Link>
      </p>
    </form>
  );
}

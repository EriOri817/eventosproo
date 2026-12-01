"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, LockKeyhole, Mail, UserRound } from "lucide-react";
import { toast } from "sonner";

export function RegisterForm() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirm: "",
  });
  const [loading, setLoading] = useState(false);

  function update(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (form.password !== form.confirm) {
      toast.error("Las contraseñas no coinciden.");
      return;
    }
    setLoading(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          phone: form.phone,
          password: form.password,
        }),
      });
      const payload = (await response.json()) as {
        redirect?: string;
        error?: string;
      };
      if (!response.ok) {
        throw new Error(payload.error || "No se pudo crear la cuenta.");
      }
      toast.success("Cuenta creada. ¡Bienvenido!");
      router.push(payload.redirect || "/cuenta");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "No se pudo crear la cuenta.",
      );
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <label>
        <span className="label">Nombre completo</span>
        <div className="relative">
          <UserRound className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            className="input pl-11"
            value={form.name}
            onChange={(event) => update("name", event.target.value)}
            placeholder="Tu nombre"
            autoComplete="name"
            required
          />
        </div>
      </label>
      <label>
        <span className="label">Correo electrónico</span>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            className="input pl-11"
            type="email"
            value={form.email}
            onChange={(event) => update("email", event.target.value)}
            placeholder="tu@correo.com"
            autoComplete="email"
            required
          />
        </div>
      </label>
      <label>
        <span className="label">Teléfono / WhatsApp</span>
        <input
          className="input"
          value={form.phone}
          onChange={(event) => update("phone", event.target.value)}
          placeholder="55 1234 5678"
          autoComplete="tel"
        />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label>
          <span className="label">Contraseña</span>
          <div className="relative">
            <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              className="input pl-11"
              type="password"
              value={form.password}
              onChange={(event) => update("password", event.target.value)}
              placeholder="Mín. 8 caracteres"
              autoComplete="new-password"
              required
            />
          </div>
        </label>
        <label>
          <span className="label">Confirmar</span>
          <input
            className="input"
            type="password"
            value={form.confirm}
            onChange={(event) => update("confirm", event.target.value)}
            placeholder="Repite la contraseña"
            autoComplete="new-password"
            required
          />
        </label>
      </div>
      <ul className="space-y-1 text-[11px] text-muted">
        <li className="flex items-center gap-1.5">
          <Check className="h-3 w-3 text-aqua" />
          Al menos 8 caracteres, una mayúscula y un número.
        </li>
        <li className="flex items-center gap-1.5">
          <Check className="h-3 w-3 text-aqua" />
          Tus datos se guardan de forma segura en Odoo.
        </li>
      </ul>
      <button type="submit" className="btn-primary w-full" disabled={loading}>
        {loading ? "Creando cuenta..." : "Crear mi cuenta"}
        <ArrowRight className="h-4 w-4" />
      </button>
      <p className="text-center text-xs text-muted">
        ¿Ya tienes cuenta?{" "}
        <Link href="/login" className="font-bold text-ink underline">
          Ingresar
        </Link>
      </p>
    </form>
  );
}

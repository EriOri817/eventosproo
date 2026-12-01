"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import { toast } from "sonner";

export function ProfileForm({
  initial,
}: {
  initial: {
    name: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    zip: string;
    rfc: string;
  };
}) {
  const router = useRouter();
  const [form, setForm] = useState(initial);
  const [loading, setLoading] = useState(false);

  function update(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    try {
      const response = await fetch("/api/account/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const payload = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(payload.error || "No se pudo guardar.");
      toast.success("Perfil actualizado.");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo guardar.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <label>
          <span className="label">Nombre</span>
          <input
            className="input"
            value={form.name}
            onChange={(event) => update("name", event.target.value)}
            required
          />
        </label>
        <label>
          <span className="label">Correo</span>
          <input className="input bg-ink/5" value={form.email} disabled />
        </label>
        <label>
          <span className="label">Teléfono</span>
          <input
            className="input"
            value={form.phone}
            onChange={(event) => update("phone", event.target.value)}
            required
          />
        </label>
        <label>
          <span className="label">RFC</span>
          <input
            className="input"
            value={form.rfc}
            onChange={(event) => update("rfc", event.target.value.toUpperCase())}
          />
        </label>
        <label className="sm:col-span-2">
          <span className="label">Dirección</span>
          <input
            className="input"
            value={form.address}
            onChange={(event) => update("address", event.target.value)}
          />
        </label>
        <label>
          <span className="label">Ciudad</span>
          <input
            className="input"
            value={form.city}
            onChange={(event) => update("city", event.target.value)}
          />
        </label>
        <label>
          <span className="label">Estado</span>
          <input
            className="input"
            value={form.state}
            onChange={(event) => update("state", event.target.value)}
          />
        </label>
        <label>
          <span className="label">Código postal</span>
          <input
            className="input"
            value={form.zip}
            onChange={(event) => update("zip", event.target.value)}
          />
        </label>
      </div>
      <button type="submit" className="btn-primary mt-5" disabled={loading}>
        <Save className="h-4 w-4" />
        {loading ? "Guardando..." : "Guardar cambios"}
      </button>
    </form>
  );
}

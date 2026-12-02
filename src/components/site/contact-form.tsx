"use client";

import { useState } from "react";
import { Check, Send } from "lucide-react";
import { toast } from "sonner";
import { eventTypes } from "@/data/catalog";
import { siteConfig } from "@/config/site";

export function ContactForm() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    eventType: "boda",
    eventDate: "",
    guests: 100,
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  function update(field: keyof typeof form, value: string | number) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          guests: Number(form.guests),
          source: "Formulario de contacto",
        }),
      });
      const payload = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(payload.error || "No se pudo enviar.");
      setSent(true);
      toast.success("Mensaje enviado. Te contactamos pronto.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo enviar.");
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <div className="rounded-xl border border-ink/10 bg-paper p-8 text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-white text-aqua">
          <Check className="h-8 w-8" />
        </span>
        <h3 className="mt-5 font-display text-2xl font-semibold">
          ¡Mensaje recibido!
        </h3>
        <p className="mt-2 text-sm leading-6 text-muted">
          Un asesor te contactará en menos de 24 horas hábiles. Si es urgente,
          escríbenos por WhatsApp.
        </p>
        <a
          href={`https://wa.me/${siteConfig.whatsapp}`}
          target="_blank"
          rel="noreferrer"
          className="btn-primary mt-5"
        >
          Abrir WhatsApp
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="card p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <label>
          <span className="label">Nombre *</span>
          <input
            className="input"
            value={form.name}
            onChange={(event) => update("name", event.target.value)}
            required
          />
        </label>
        <label>
          <span className="label">Correo *</span>
          <input
            className="input"
            type="email"
            value={form.email}
            onChange={(event) => update("email", event.target.value)}
            required
          />
        </label>
        <label>
          <span className="label">Teléfono *</span>
          <input
            className="input"
            value={form.phone}
            onChange={(event) => update("phone", event.target.value)}
            required
          />
        </label>
        <label>
          <span className="label">Tipo de evento</span>
          <select
            className="input"
            value={form.eventType}
            onChange={(event) => update("eventType", event.target.value)}
          >
            {eventTypes.map((type) => (
              <option key={type.id} value={type.id}>
                {type.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="label">Fecha tentativa</span>
          <input
            className="input"
            type="date"
            value={form.eventDate}
            onChange={(event) => update("eventDate", event.target.value)}
          />
        </label>
        <label>
          <span className="label">Invitados</span>
          <input
            className="input"
            type="number"
            min={1}
            value={form.guests}
            onChange={(event) => update("guests", Number(event.target.value))}
          />
        </label>
        <label className="sm:col-span-2">
          <span className="label">Cuéntanos del evento *</span>
          <textarea
            className="input min-h-32 resize-y"
            value={form.message}
            onChange={(event) => update("message", event.target.value)}
            placeholder="Lugar, estilo, colores, servicios que te interesan..."
            required
          />
        </label>
      </div>
      <button type="submit" className="btn-primary mt-5 w-full" disabled={loading}>
        <Send className="h-4 w-4" />
        {loading ? "Enviando..." : "Enviar mensaje"}
      </button>
      <p className="mt-3 text-center text-[10px] leading-4 text-muted">
        Al enviar aceptas el aviso de privacidad. No compartimos tus datos.
      </p>
    </form>
  );
}

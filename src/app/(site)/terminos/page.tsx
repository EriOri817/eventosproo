import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Términos y condiciones",
  description: "Términos y condiciones de EventosPro.",
};

export default function TermsPage() {
  return (
    <section className="section-space">
      <div className="page-shell max-w-3xl">
        <p className="eyebrow">Legal</p>
        <h1 className="display-title mt-2">Términos y condiciones</h1>
        <p className="mt-3 text-sm text-muted">
          Última actualización: {new Date().getFullYear()}
        </p>
        <div className="mt-8 space-y-6 text-sm leading-7 text-ink/75">
          <section>
            <h2 className="font-display text-2xl font-semibold text-ink">
              1. Cotizaciones
            </h2>
            <p className="mt-2">
              Las cotizaciones generadas en el sitio son informativas y están
              sujetas a disponibilidad, confirmación de proveedores y vigencia.
              El precio final se confirma al momento de reservar.
            </p>
          </section>
          <section>
            <h2 className="font-display text-2xl font-semibold text-ink">
              2. Reservas y pagos
            </h2>
            <p className="mt-2">
              La reserva se confirma con el anticipo del 50 % o el pago total,
              según se elija. El saldo restante debe liquidarse antes del evento.
              Los pagos se procesan con Stripe; no almacenamos datos de tarjeta.
            </p>
          </section>
          <section>
            <h2 className="font-display text-2xl font-semibold text-ink">
              3. Cambios y cancelaciones
            </h2>
            <p className="mt-2">
              Los cambios están sujetos a disponibilidad. Las cancelaciones y
              penalizaciones dependen de los proveedores y del tiempo de aviso.
              Te informaremos por escrito antes de aplicar cualquier cargo.
            </p>
          </section>
          <section>
            <h2 className="font-display text-2xl font-semibold text-ink">
              4. Responsabilidad
            </h2>
            <p className="mt-2">
              EventosPro coordina proveedores y personal. No somos responsables
              por causas de fuerza mayor, condiciones de la sede, retrasos
              ajenos o daños ocasionados por terceros. Contamos con protocolos
              de seguridad y coordinación.
            </p>
          </section>
          <section>
            <h2 className="font-display text-2xl font-semibold text-ink">
              5. Uso del sitio
            </h2>
            <p className="mt-2">
              El contenido, imágenes y marcas son propiedad de EventosPro o de
              sus licenciantes. No está permitido su uso comercial sin
              autorización. Los datos de cuenta son personales e
              intransferibles.
            </p>
          </section>
          <p className="rounded-2xl bg-lemon/25 p-4 text-xs leading-6 text-ink/70">
            Estos términos son una base para el proyecto académico EventosPro.
            Antes de operar comercialmente deben ser revisados por un
            especialista legal.
          </p>
          <Link href="/contacto" className="btn-secondary">
            Tengo una duda
          </Link>
        </div>
      </div>
    </section>
  );
}

import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Aviso de privacidad",
  description: "Aviso de privacidad de EventosPro.",
};

export default function PrivacyPage() {
  return (
    <section className="section-space">
      <div className="page-shell max-w-3xl">
        <p className="eyebrow">Legal</p>
        <h1 className="display-title mt-2">Aviso de privacidad</h1>
        <p className="mt-3 text-sm text-muted">
          Última actualización: {new Date().getFullYear()}
        </p>
        <div className="mt-8 space-y-6 text-sm leading-7 text-ink/75">
          <p>
            {siteConfig.legalName}, con domicilio en {siteConfig.address}, es
            responsable del tratamiento de tus datos personales conforme a la
            Ley Federal de Protección de Datos Personales en Posesión de los
            Particulares (LFPDPPP).
          </p>
          <section>
            <h2 className="font-display text-2xl font-semibold text-ink">
              Datos que recabamos
            </h2>
            <p className="mt-2">
              Nombre, correo electrónico, teléfono, empresa, RFC, dirección,
              datos del evento (fecha, sede, invitados) y datos de pago
              procesados por Stripe. No almacenamos números de tarjeta.
            </p>
          </section>
          <section>
            <h2 className="font-display text-2xl font-semibold text-ink">
              Finalidades
            </h2>
            <p className="mt-2">
              Cotizar y organizar tu evento, procesar pagos, emitir facturas,
              dar seguimiento a tu pedido, enviarte información relacionada y
              cumplir obligaciones legales. Para finalidades secundarias
              (marketing) puedes oponerte escribiendo a {siteConfig.email}.
            </p>
          </section>
          <section>
            <h2 className="font-display text-2xl font-semibold text-ink">
              Transferencias y encargados
            </h2>
            <p className="mt-2">
              Utilizamos proveedores como Odoo (ERP/CRM), Stripe (pagos), Vercel
              (hosting) y servicios de correo. Estos proveedores tratan datos
              bajo sus propias políticas y medidas de seguridad. No vendemos tus
              datos.
            </p>
          </section>
          <section>
            <h2 className="font-display text-2xl font-semibold text-ink">
              Derechos ARCO
            </h2>
            <p className="mt-2">
              Puedes ejercer tus derechos de acceso, rectificación, cancelación
              u oposición enviando un correo a {siteConfig.email} con tu nombre
              y la solicitud. Responderemos en los plazos que marca la ley.
            </p>
          </section>
          <section>
            <h2 className="font-display text-2xl font-semibold text-ink">
              Seguridad
            </h2>
            <p className="mt-2">
              Aplicamos medidas administrativas, técnicas y físicas razonables:
              conexiones HTTPS, control de acceso, validación de datos y
              proveedores con estándares de seguridad. Ningún sistema es
              infalible; si detectas un incidente, contáctanos de inmediato.
            </p>
          </section>
          <p className="rounded-2xl bg-lemon/25 p-4 text-xs leading-6 text-ink/70">
            Este documento es una base informativa para el proyecto académico
            EventosPro. Antes de operar comercialmente, debe ser revisado por un
            especialista legal y completarse con los datos fiscales y de
            contacto definitivos.
          </p>
        </div>
      </div>
    </section>
  );
}

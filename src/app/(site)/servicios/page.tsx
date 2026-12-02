import type { Metadata } from "next";
import { CollectionPage } from "@/components/site/collection-page";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Servicios para eventos",
  description:
    "Banquete, barra de bebidas, fotografía, video, DJ, decoración, planeación, seguridad y logística para tu evento.",
};

export default function ServiciosPage() {
  return (
    <CollectionPage
      kind="service"
      eyebrow="Servicios"
      title="Experiencias que se sienten."
      description="Gastronomía, contenido, música, decoración y logística. Servicios coordinados para que todo llegue a tiempo y se vea increíble."
      image="https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1400&q=82"
      bullets={["Proveedores verificados", "Coordinación incluida", "Opciones a medida", "Cobertura CDMX"]}
    />
  );
}

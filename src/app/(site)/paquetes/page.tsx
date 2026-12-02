import type { Metadata } from "next";
import { CollectionPage } from "@/components/site/collection-page";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Paquetes para eventos",
  description:
    "Paquetes de boda, XV años, eventos corporativos y celebraciones con montaje, producción y coordinación incluidos.",
};

export default function PaquetesPage() {
  return (
    <CollectionPage
      kind="package"
      eyebrow="Paquetes"
      title="Paquetes para tu evento"
      description="Elige una base y agrégale mobiliario, servicios o personal. Los paquetes incluyen montaje, coordinación y proveedores confirmados para la fecha."
      image="https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1400&q=82"
      bullets={["Montaje incluido", "Precios en MXN", "Anticipo del 50%", "Personalizable"]}
    />
  );
}

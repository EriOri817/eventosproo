import type { Metadata } from "next";
import { CollectionPage } from "@/components/site/collection-page";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Productos y mobiliario para eventos",
  description:
    "Renta de sillas, mesas, carpas, audio, iluminación, pantallas, pista de baile y más para tu evento.",
};

export default function ProductosPage() {
  return (
    <CollectionPage
      kind="product"
      eyebrow="Productos"
      title="Todo lo que tu evento necesita."
      description="Mobiliario, estructuras, producción y efectos. Renta por pieza o por evento, con montaje y soporte técnico."
      image="https://images.unsplash.com/photo-1478146896981-b80fe463b330?auto=format&fit=crop&w=1400&q=82"
      bullets={["Renta flexible", "Montaje disponible", "Equipo profesional", "Stock en tiempo real"]}
    />
  );
}

import type { Metadata } from "next";
import { CollectionPage } from "@/components/site/collection-page";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Personal para eventos",
  description:
    "Meseros, bartenders, chef, fotógrafo, DJ, edecanes, seguridad, animadores y montajistas para tu evento.",
};

export default function PersonalPage() {
  return (
    <CollectionPage
      kind="staff"
      eyebrow="Personal"
      title="Las personas correctas, en el momento correcto."
      description="Contrata por hora al equipo que tu evento necesita. Perfiles con experiencia, uniforme y coordinación incluida."
      image="https://images.unsplash.com/photo-1541532713592-79a0317b6b77?auto=format&fit=crop&w=1400&q=82"
      bullets={["Por hora", "Perfiles verificados", "Uniforme incluido", "Coordinación"]}
    />
  );
}

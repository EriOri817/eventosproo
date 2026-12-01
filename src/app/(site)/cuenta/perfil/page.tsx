import type { Metadata } from "next";
import { requireSession } from "@/lib/auth";
import { ProfileForm } from "@/components/account/profile-form";

export const metadata: Metadata = {
  title: "Mi perfil",
};

export default async function AccountProfilePage() {
  const session = await requireSession("/cuenta/perfil");

  return (
    <div>
      <p className="eyebrow">Perfil</p>
      <h1 className="mt-2 font-display text-4xl font-semibold tracking-[-0.04em]">
        Tus datos.
      </h1>
      <p className="mt-2 text-sm text-muted">
        Mantén actualizada tu información para agilizar reservas y facturación.
      </p>
      <div className="mt-6">
        <ProfileForm
          initial={{
            name: session.name,
            email: session.email,
            phone: "",
            address: "",
            city: "",
            state: "",
            zip: "",
            rfc: "",
          }}
        />
      </div>
    </div>
  );
}

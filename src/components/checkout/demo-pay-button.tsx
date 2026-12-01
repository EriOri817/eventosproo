"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CreditCard } from "lucide-react";
import { toast } from "sonner";

export function DemoPayButton({ orderRef }: { orderRef: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function pay() {
    setLoading(true);
    try {
      const response = await fetch("/api/demo-pay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ref: orderRef }),
      });
      const payload = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(payload.error || "Error");
      toast.success("Pago demo aprobado. Pedido confirmado.");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo pagar.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <button type="button" onClick={pay} disabled={loading} className="btn-coral">
      <CreditCard className="h-4 w-4" />
      {loading ? "Procesando..." : "Simular pago aprobado"}
    </button>
  );
}

import type { Order, OrderStatus, PaymentStatus } from "@/types";

const statusMap: Record<OrderStatus, { label: string; className: string }> = {
  draft: { label: "Borrador", className: "bg-ink/5 text-ink/60" },
  confirmed: { label: "Confirmado", className: "bg-aqua/10 text-[#00776e]" },
  in_progress: { label: "En preparación", className: "bg-lemon/40 text-ink" },
  completed: { label: "Completado", className: "bg-emerald-100 text-emerald-700" },
  cancelled: { label: "Cancelado", className: "bg-red-50 text-red-700" },
};

const paymentMap: Record<PaymentStatus, { label: string; className: string }> = {
  pending: { label: "Pago pendiente", className: "bg-lemon/40 text-ink" },
  paid: { label: "Pagado", className: "bg-emerald-100 text-emerald-700" },
  deposit_paid: { label: "Anticipo pagado", className: "bg-aqua/10 text-[#00776e]" },
  failed: { label: "Pago fallido", className: "bg-red-50 text-red-700" },
  refunded: { label: "Reembolsado", className: "bg-ink/5 text-ink/60" },
};

export function OrderStatusBadge({ order }: { order: Order }) {
  const status = statusMap[order.status];
  return (
    <span
      className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] ${status.className}`}
    >
      {status.label}
    </span>
  );
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const item = paymentMap[status];
  return (
    <span
      className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] ${item.className}`}
    >
      {item.label}
    </span>
  );
}

"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { updateOrderStatus } from "@/lib/odoo/repository";
import type { OrderStatus } from "@/types";

const allowed: OrderStatus[] = [
  "draft",
  "confirmed",
  "in_progress",
  "completed",
  "cancelled",
];

export async function changeOrderStatus(formData: FormData) {
  await requireAdmin();
  const ref = String(formData.get("ref") ?? "");
  const status = String(formData.get("status") ?? "") as OrderStatus;
  if (!ref || !allowed.includes(status)) {
    throw new Error("Estado o referencia inválida.");
  }
  await updateOrderStatus(ref, status);
  revalidatePath("/admin/pedidos");
  revalidatePath(`/admin/pedidos/${ref}`);
  revalidatePath("/admin");
}

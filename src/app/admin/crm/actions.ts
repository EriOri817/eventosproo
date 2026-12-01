"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { updateLeadStatus } from "@/lib/odoo/repository";
import type { LeadStatus } from "@/types";

const allowed: LeadStatus[] = ["new", "contacted", "quoted", "won", "lost"];

export async function changeLeadStatus(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "") as LeadStatus;
  if (!id || !allowed.includes(status)) {
    throw new Error("Lead o estado inválido.");
  }
  await updateLeadStatus(id, status);
  revalidatePath("/admin/crm");
  revalidatePath("/admin");
}

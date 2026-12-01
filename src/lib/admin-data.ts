import "server-only";

import type { DashboardData } from "@/types";
import { getAllLeads, getAllOrders, getInventory } from "@/lib/odoo/repository";
import { todayISO } from "@/lib/utils";

export async function getDashboardData(): Promise<DashboardData> {
  const [orders, leads, inventory] = await Promise.all([
    getAllOrders().catch(() => []),
    getAllLeads().catch(() => []),
    getInventory().catch(() => []),
  ]);

  const paidStatuses = new Set(["paid", "deposit_paid"]);
  const paidOrders = orders.filter((order) =>
    paidStatuses.has(order.paymentStatus),
  );
  const revenue = paidOrders.reduce((sum, order) => sum + order.amountPaid, 0);
  const upcomingEvents = orders.filter(
    (order) =>
      order.event.date >= todayISO() &&
      !["cancelled", "completed"].includes(order.status),
  ).length;

  const months = Array.from({ length: 6 }).map((_, index) => {
    const date = new Date();
    date.setMonth(date.getMonth() - (5 - index));
    return {
      key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`,
      label: new Intl.DateTimeFormat("es-MX", { month: "short" }).format(date),
      value: 0,
    };
  });

  for (const order of paidOrders) {
    const date = new Date(order.createdAt);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    const month = months.find((item) => item.key === key);
    if (month) month.value += order.amountPaid;
  }

  return {
    revenue,
    orders: orders.length,
    avgTicket: orders.length ? Math.round(revenue / orders.length) : 0,
    leads: leads.filter((lead) => lead.status !== "lost").length,
    upcomingEvents,
    lowStock: inventory
      .filter((item) => item.available <= item.reorder)
      .slice(0, 5),
    recentOrders: orders.slice(0, 5),
    recentLeads: leads.slice(0, 4),
    monthlyRevenue: months.map(({ label, value }) => ({ month: label, value })),
  };
}

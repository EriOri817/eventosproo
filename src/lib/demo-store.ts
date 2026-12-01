import "server-only";

import { catalog, products } from "@/data/catalog";
import type {
  CustomerInfo,
  EventDetails,
  InventoryItem,
  Invoice,
  Lead,
  Order,
  OrderStatus,
  PaymentStatus,
  SessionUser,
} from "@/types";
import {
  addDaysISO,
  calculateTotals,
  generateOrderRef,
  lineTotal,
  todayISO,
} from "@/lib/utils";

type DemoUser = SessionUser & { password: string };

type DemoStore = {
  orders: Order[];
  leads: Lead[];
  users: DemoUser[];
  invoices: Invoice[];
  sequence: number;
};

declare global {
  var __eventosproDemoStore: DemoStore | undefined;
}

const baseEvent = (type: string, date: string, guests: number, venue: string): EventDetails => ({
  type,
  date,
  startTime: "18:00",
  endTime: "23:00",
  guests,
  city: "Ciudad de México",
  venue,
  notes: "",
});

function makeOrder({
  ref,
  customer,
  event,
  items,
  status,
  paymentStatus,
  paymentOption = "deposit",
  createdAt,
  notes,
}: {
  ref?: string;
  customer: CustomerInfo;
  event: EventDetails;
  items: { sku: string; quantity: number; hours?: number }[];
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentOption?: "deposit" | "full";
  createdAt?: string;
  notes?: string;
}): Order {
  const orderItems = items.map(({ sku, quantity, hours }) => {
    const product = catalog.find((item) => item.sku === sku);
    if (!product) throw new Error(`SKU demo no encontrado: ${sku}`);
    const unitPrice = product.price;
    const total = lineTotal({
      unitPrice,
      quantity,
      hours,
      kind: product.kind,
    });
    return {
      sku,
      name: product.name,
      kind: product.kind,
      unitPrice,
      quantity,
      hours: product.kind === "staff" ? hours ?? 4 : undefined,
      total,
    };
  });
  const subtotal = orderItems.reduce((sum, item) => sum + item.total, 0);
  const totals = calculateTotals(subtotal);
  const amountPaid =
    paymentStatus === "paid"
      ? totals.total
      : paymentStatus === "deposit_paid"
        ? totals.deposit
        : 0;

  return {
    id: crypto.randomUUID(),
    ref: ref ?? generateOrderRef(),
    status,
    paymentStatus,
    paymentOption,
    customer,
    event,
    items: orderItems,
    subtotal: totals.subtotal,
    tax: totals.tax,
    total: totals.total,
    deposit: totals.deposit,
    amountPaid,
    currency: "MXN",
    createdAt: createdAt ?? new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    notes,
    demo: true,
  };
}

function createSeedStore(): DemoStore {
  const orders: Order[] = [
    makeOrder({
      ref: "EP-20261118-A7K2P",
      customer: {
        name: "Mariana López",
        email: "cliente@eventospro.mx",
        phone: "+52 55 1111 2233",
        city: "Ciudad de México",
        rfc: "LOMA900101ABC",
      },
      event: baseEvent("boda", addDaysISO(24), 120, "Hacienda San Gabriel"),
      items: [
        { sku: "PKG-BODA", quantity: 1 },
        { sku: "PRD-FLORES", quantity: 1 },
        { sku: "STF-COORDINADOR", quantity: 1, hours: 8 },
      ],
      status: "confirmed",
      paymentStatus: "deposit_paid",
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
      notes: "Ceremonia al aire libre. Menú vegetariano para 12 invitados.",
    }),
    makeOrder({
      ref: "EP-20261119-M4Q8L",
      customer: {
        name: "Ximena Ramírez",
        email: "ximena@example.com",
        phone: "+52 55 4444 8899",
      },
      event: baseEvent("xv", addDaysISO(12), 140, "Salón Cristal"),
      items: [
        { sku: "PKG-XV", quantity: 1 },
        { sku: "PRD-FOTOBOOTH", quantity: 1 },
      ],
      status: "confirmed",
      paymentStatus: "paid",
      paymentOption: "full",
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
    }),
    makeOrder({
      ref: "EP-20261120-C9N3R",
      customer: {
        name: "Laura Méndez",
        email: "laura@example.com",
        phone: "+52 55 2323 4545",
        company: "Nova Labs",
        rfc: "NLA210315XYZ",
      },
      event: baseEvent("corporativo", addDaysISO(8), 180, "Centro de Convenciones Santa Fe"),
      items: [
        { sku: "PKG-CORPORATIVO", quantity: 1 },
        { sku: "SRV-FOTO", quantity: 1 },
        { sku: "STF-EDECAN", quantity: 4, hours: 6 },
      ],
      status: "in_progress",
      paymentStatus: "deposit_paid",
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 8).toISOString(),
    }),
    makeOrder({
      ref: "EP-20261121-T6V1B",
      customer: {
        name: "Diego Herrera",
        email: "diego@example.com",
        phone: "+52 55 6767 1212",
      },
      event: baseEvent("cumpleanos", addDaysISO(30), 60, "Terraza Roma Norte"),
      items: [
        { sku: "PKG-FIESTA", quantity: 1 },
        { sku: "PRD-HUMO", quantity: 1 },
      ],
      status: "draft",
      paymentStatus: "pending",
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
    }),
    makeOrder({
      ref: "EP-20261115-Z2J7H",
      customer: {
        name: "Andrea Solís",
        email: "andrea@example.com",
        phone: "+52 55 9090 3030",
      },
      event: baseEvent("graduacion", addDaysISO(-6), 90, "Auditorio Tec"),
      items: [
        { sku: "PKG-ESENCIAL", quantity: 1 },
        { sku: "SRV-TRANSPORTE", quantity: 1 },
      ],
      status: "completed",
      paymentStatus: "paid",
      paymentOption: "full",
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 45).toISOString(),
    }),
    makeOrder({
      ref: "EP-20261112-P8S4D",
      customer: {
        name: "Sofía Torres",
        email: "sofia@example.com",
        phone: "+52 55 7878 0909",
      },
      event: baseEvent("boda", addDaysISO(-20), 80, "Jardín Las Palmas"),
      items: [
        { sku: "PKG-BODA", quantity: 1 },
        { sku: "SRV-VIDEO", quantity: 1 },
      ],
      status: "completed",
      paymentStatus: "paid",
      paymentOption: "full",
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 70).toISOString(),
    }),
    makeOrder({
      ref: "EP-20261122-K5W9F",
      customer: {
        name: "Ricardo Nava",
        email: "ricardo@example.com",
        phone: "+52 55 3434 5656",
        company: "Grupo Nava",
      },
      event: baseEvent("corporativo", addDaysISO(45), 250, "Expo Santa Fe"),
      items: [
        { sku: "PKG-CORPORATIVO", quantity: 1 },
        { sku: "PRD-PANTALLA", quantity: 1 },
        { sku: "STF-MESERO", quantity: 8, hours: 6 },
      ],
      status: "confirmed",
      paymentStatus: "deposit_paid",
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
    }),
  ];

  const leads: Lead[] = [
    {
      id: crypto.randomUUID(),
      name: "Paola Ruiz",
      email: "paola@example.com",
      phone: "+52 55 1234 0001",
      eventType: "boda",
      eventDate: addDaysISO(120),
      guests: 150,
      budget: 140000,
      message: "Busco una boda en jardín con ceremonia y banquete.",
      source: "Sitio web",
      status: "new",
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
    },
    {
      id: crypto.randomUUID(),
      name: "Alejandro Cruz",
      email: "alejandro@example.com",
      phone: "+52 55 1234 0002",
      eventType: "corporativo",
      eventDate: addDaysISO(35),
      guests: 200,
      budget: 90000,
      message: "Lanzamiento de producto con pantalla LED y registro.",
      source: "Instagram",
      status: "contacted",
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
    },
    {
      id: crypto.randomUUID(),
      name: "Fernanda Gil",
      email: "fernanda@example.com",
      phone: "+52 55 1234 0003",
      eventType: "xv",
      eventDate: addDaysISO(75),
      guests: 110,
      budget: 85000,
      message: "Quiero una fiesta con pista LED y efectos.",
      source: "Sitio web",
      status: "quoted",
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    },
    {
      id: crypto.randomUUID(),
      name: "Jorge Medina",
      email: "jorge@example.com",
      phone: "+52 55 1234 0004",
      eventType: "cumpleanos",
      eventDate: addDaysISO(20),
      guests: 50,
      budget: 35000,
      message: "Cumpleaños número 40, ambiente relajado.",
      source: "WhatsApp",
      status: "won",
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 4).toISOString(),
    },
    {
      id: crypto.randomUUID(),
      name: "Valeria Ortiz",
      email: "valeria@example.com",
      phone: "+52 55 1234 0005",
      eventType: "graduacion",
      eventDate: addDaysISO(60),
      guests: 70,
      budget: 40000,
      message: "Graduación de preparatoria, busco paquete completo.",
      source: "Facebook",
      status: "new",
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 30).toISOString(),
    },
    {
      id: crypto.randomUUID(),
      name: "Héctor Bravo",
      email: "hector@example.com",
      phone: "+52 55 1234 0006",
      eventType: "concierto",
      eventDate: addDaysISO(90),
      guests: 400,
      budget: 250000,
      message: "Festival independiente, necesito producción y seguridad.",
      source: "Sitio web",
      status: "contacted",
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    },
    {
      id: crypto.randomUUID(),
      name: "Renata Flores",
      email: "renata@example.com",
      phone: "+52 55 1234 0007",
      eventType: "boda",
      eventDate: addDaysISO(180),
      guests: 100,
      budget: 120000,
      message: "Boda destino en Valle de Bravo.",
      source: "Pinterest",
      status: "lost",
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10).toISOString(),
    },
  ];

  const users: DemoUser[] = [
    {
      odooUid: 2,
      partnerId: 2,
      email: "cliente@eventospro.mx",
      name: "Mariana López",
      role: "customer",
      demo: true,
      password: "Demo1234!",
    },
    {
      odooUid: 1,
      partnerId: 1,
      email: "admin@eventospro.mx",
      name: "Erika Ortega",
      role: "admin",
      demo: true,
      password: "Admin1234!",
    },
  ];

  const invoices: Invoice[] = [
    {
      id: "INV-2026-001",
      number: "FAC-2026-001",
      customer: "Mariana López",
      date: addDaysISO(-5),
      dueDate: addDaysISO(10),
      total: 179916,
      status: "posted",
    },
    {
      id: "INV-2026-002",
      number: "FAC-2026-002",
      customer: "Ximena Ramírez",
      date: addDaysISO(-3),
      dueDate: addDaysISO(12),
      total: 109464,
      status: "paid",
    },
    {
      id: "INV-2026-003",
      number: "FAC-2026-003",
      customer: "Nova Labs",
      date: addDaysISO(-8),
      dueDate: addDaysISO(7),
      total: 90828,
      status: "overdue",
    },
    {
      id: "INV-2026-004",
      number: "FAC-2026-004",
      customer: "Auditorio Tec",
      date: addDaysISO(-45),
      dueDate: addDaysISO(-30),
      total: 46284,
      status: "paid",
    },
    {
      id: "INV-2026-005",
      number: "FAC-2026-005",
      customer: "Grupo Nava",
      date: addDaysISO(-2),
      dueDate: addDaysISO(15),
      total: 85000,
      status: "draft",
    },
  ];

  return { orders, leads, users, invoices, sequence: 100 };
}

export function getDemoStore() {
  if (!globalThis.__eventosproDemoStore) {
    globalThis.__eventosproDemoStore = createSeedStore();
  }
  return globalThis.__eventosproDemoStore;
}

export function findDemoUser(email: string) {
  return getDemoStore().users.find(
    (user) => user.email.toLowerCase() === email.toLowerCase(),
  );
}

export function addDemoUser(user: DemoUser) {
  const store = getDemoStore();
  if (findDemoUser(user.email)) {
    throw new Error("Ya existe una cuenta con este correo.");
  }
  store.users.push(user);
  return user;
}

export function updateDemoUser(
  email: string,
  patch: Partial<Pick<DemoUser, "name">> & { phone?: string },
) {
  const store = getDemoStore();
  const user = store.users.find(
    (candidate) => candidate.email.toLowerCase() === email.toLowerCase(),
  );
  if (!user) return null;
  if (patch.name) user.name = patch.name;
  return user;
}

export function addDemoOrder(order: Order) {
  const store = getDemoStore();
  const existing = store.orders.find((item) => item.ref === order.ref);
  if (existing) return existing;
  store.orders.unshift(order);
  return order;
}

export function updateDemoOrder(ref: string, patch: Partial<Order>) {
  const store = getDemoStore();
  const index = store.orders.findIndex((item) => item.ref === ref);
  if (index === -1) return null;
  store.orders[index] = {
    ...store.orders[index],
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  return store.orders[index];
}

export function getDemoOrderByRef(ref: string) {
  return getDemoStore().orders.find((order) => order.ref === ref) ?? null;
}

export function getDemoOrdersByEmail(email: string) {
  return getDemoStore().orders.filter(
    (order) => order.customer.email.toLowerCase() === email.toLowerCase(),
  );
}

export function getDemoOrders() {
  return getDemoStore().orders;
}

export function addDemoLead(lead: Lead) {
  const store = getDemoStore();
  store.leads.unshift(lead);
  return lead;
}

export function updateDemoLead(id: string, status: Lead["status"]) {
  const store = getDemoStore();
  const lead = store.leads.find((candidate) => candidate.id === id);
  if (!lead) return null;
  lead.status = status;
  return lead;
}

export function getDemoLeads() {
  return getDemoStore().leads;
}

export function getDemoInvoices() {
  return getDemoStore().invoices;
}

export function getDemoInventory(): InventoryItem[] {
  return products.map((product, index) => {
    const stock = product.stock ?? 20 + index * 3;
    const reserved = Math.min(stock, 3 + ((index * 7) % 18));
    return {
      sku: product.sku,
      name: product.name,
      category: product.category,
      stock,
      reserved,
      available: Math.max(0, stock - reserved),
      reorder: Math.max(4, Math.round(stock * 0.15)),
      unit: product.unit,
      image: product.image,
    };
  });
}

export function getDemoCustomers() {
  const store = getDemoStore();
  const byEmail = new Map<
    string,
    {
      name: string;
      email: string;
      phone: string;
      orders: number;
      totalSpent: number;
      lastOrder: string;
      company?: string;
    }
  >();

  for (const order of store.orders) {
    const current = byEmail.get(order.customer.email);
    byEmail.set(order.customer.email, {
      name: order.customer.name,
      email: order.customer.email,
      phone: order.customer.phone,
      orders: (current?.orders ?? 0) + 1,
      totalSpent: (current?.totalSpent ?? 0) + order.amountPaid,
      lastOrder: order.createdAt,
      company: order.customer.company,
    });
  }

  return Array.from(byEmail.values()).sort((a, b) =>
    b.totalSpent - a.totalSpent,
  );
}

export function getDemoOrderStats() {
  const orders = getDemoOrders();
  const paid = orders.filter((order) =>
    ["paid", "deposit_paid"].includes(order.paymentStatus),
  );
  const revenue = paid.reduce((sum, order) => sum + order.amountPaid, 0);
  const upcomingEvents = orders.filter(
    (order) =>
      order.event.date >= todayISO() &&
      !["cancelled", "completed"].includes(order.status),
  ).length;
  return {
    revenue,
    orders: orders.length,
    avgTicket: orders.length ? Math.round(revenue / orders.length) : 0,
    leads: getDemoLeads().filter((lead) => lead.status !== "lost").length,
    upcomingEvents,
  };
}

export type { DemoUser };

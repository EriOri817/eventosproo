import "server-only";

import { catalog, products, staff as demoStaff } from "@/data/catalog";
import type {
  CartItem,
  CatalogItem,
  CustomerInfo,
  EventDetails,
  InventoryItem,
  Invoice,
  Lead,
  LeadStatus,
  Order,
  OrderStatus,
  PaymentStatus,
} from "@/types";
import { calculateTotals, lineTotal } from "@/lib/utils";
import { isDemoMode } from "@/lib/env";
import {
  addDemoLead,
  addDemoOrder,
  getDemoCustomers,
  getDemoInvoices,
  getDemoInventory,
  getDemoLeads,
  getDemoOrderByRef,
  getDemoOrders,
  getDemoOrdersByEmail,
  updateDemoOrder,
} from "@/lib/demo-store";
import {
  odooAction,
  odooCreate,
  odooRead,
  odooSearchRead,
  odooWrite,
  OdooError,
} from "@/lib/odoo/client";

type OdooProduct = {
  id: number;
  name: string;
  default_code: string | false;
  list_price: number;
  categ_id: [number, string] | false;
  qty_available?: number;
  free_qty?: number;
  type?: string;
  description_sale?: string | false;
};

type OdooSaleOrder = {
  id: number;
  name: string;
  partner_id: [number, string] | false;
  amount_total: number;
  amount_tax: number;
  amount_untaxed: number;
  state: string;
  date_order: string;
  commitment_date: string | false;
  client_order_ref: string | false;
  note: string | false;
  invoice_status: string | false;
};

type OdooLead = {
  id: number;
  name: string;
  contact_name: string | false;
  email_from: string | false;
  phone: string | false;
  description: string | false;
  type: string;
  stage_id: [number, string] | false;
  create_date: string;
  expected_revenue?: number;
  event_date?: string | false;
};

type OdooInvoice = {
  id: number;
  name: string;
  partner_id: [number, string] | false;
  invoice_date: string | false;
  invoice_date_due: string | false;
  amount_total: number;
  state: string;
  payment_state: string | false;
};

type OdooPartner = {
  id: number;
  name: string;
  email: string | false;
  phone: string | false;
  city: string | false;
  create_date: string;
  sale_order_count?: number;
};

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=82";

export function getCatalogSource() {
  return isDemoMode() ? "demo" : "odoo";
}

function mapOdooKind(product: OdooProduct): CatalogItem["kind"] {
  const category = product.categ_id ? product.categ_id[1].toLowerCase() : "";
  if (category.includes("personal") || category.includes("staff")) return "staff";
  if (product.type === "service" || category.includes("servicio")) return "service";
  return "product";
}

function productToCatalog(product: OdooProduct): CatalogItem {
  const kind = mapOdooKind(product);
  const sku = product.default_code || `ODOO-${product.id}`;
  const local = catalog.find((item) => item.sku === sku);
  if (local) {
    return {
      ...local,
      odooId: product.id,
      price: product.list_price || local.price,
      stock: Math.round(product.free_qty ?? product.qty_available ?? local.stock ?? 0),
    };
  }
  return {
    id: `odoo-${product.id}`,
    sku,
    kind,
    name: product.name,
    slug: `odoo-${product.id}`,
    shortDescription:
      (product.description_sale || "Producto disponible en Odoo.").slice(0, 180),
    description:
      product.description_sale ||
      "Producto sincronizado desde Odoo. Personalízalo desde el ERP.",
    price: product.list_price,
    unit: kind === "staff" ? "hora" : "evento",
    unitLabel: kind === "staff" ? "por hora" : "por evento",
    image: FALLBACK_IMAGE,
    category: product.categ_id ? product.categ_id[1] : "Odoo",
    eventTypes: ["boda", "xv", "corporativo", "cumpleanos", "graduacion"],
    tags: ["Odoo", product.type ?? "producto"],
    stock: Math.round(product.free_qty ?? product.qty_available ?? 0),
    rating: 4.8,
    reviews: 0,
    odooId: product.id,
  };
}

export async function getCatalogItems(): Promise<CatalogItem[]> {
  if (isDemoMode()) return catalog;

  try {
    const records = await odooSearchRead<OdooProduct>(
      "product.product",
      [["sale_ok", "=", true]],
      [
        "id",
        "name",
        "default_code",
        "list_price",
        "categ_id",
        "qty_available",
        "free_qty",
        "type",
        "description_sale",
      ],
      { limit: 250, order: "name asc" },
    );

    const bySku = new Map(
      records
        .filter((record) => Boolean(record.default_code))
        .map((record) => [String(record.default_code), record]),
    );

    const merged = catalog.map((item) => {
      const record = bySku.get(item.sku);
      return record ? productToCatalog(record) : item;
    });

    const localSkus = new Set(catalog.map((item) => item.sku));
    const extra = records
      .filter((record) => !record.default_code || !localSkus.has(String(record.default_code)))
      .map(productToCatalog);

    return [...merged, ...extra];
  } catch (error) {
    console.error("[Odoo] No se pudo leer el catálogo:", error);
    return catalog;
  }
}

export type CreateOrderInput = {
  ref: string;
  customer: CustomerInfo;
  event: EventDetails;
  items: CartItem[];
  paymentOption: "deposit" | "full";
  partnerId?: number;
  notes?: string;
};

function notePayload(input: CreateOrderInput, totals: ReturnType<typeof calculateTotals>) {
  const readable = [
    `Evento: ${input.event.type}`,
    `Fecha: ${input.event.date} ${input.event.startTime}`,
    `Invitados: ${input.event.guests}`,
    `Sede: ${input.event.venue || "Por definir"}`,
    `Ciudad: ${input.event.city}`,
    `Pago: ${input.paymentOption === "full" ? "Total" : "Anticipo 50%"}`,
    input.notes ? `Notas: ${input.notes}` : "",
    `[eventospro]${JSON.stringify({
      siteRef: input.ref,
      event: input.event,
      items: input.items,
      totals,
      paymentStatus: "pending",
    })}`,
  ]
    .filter(Boolean)
    .join("\n");
  return readable;
}

function parseNote(note: string | false | null | undefined) {
  if (!note) return null;
  // Odoo guarda note como HTML; quitamos etiquetas antes de leer el JSON.
  const clean = note.replace(/<[^>]*>/g, "").trim();
  const marker = clean.indexOf("[eventospro]");
  if (marker === -1) return null;
  const raw = clean.slice(marker + "[eventospro]".length).trim();
  const jsonEnd = raw.lastIndexOf("}");
  if (jsonEnd === -1) return null;
  try {
    return JSON.parse(raw.slice(0, jsonEnd + 1)) as {
      siteRef?: string;
      event?: EventDetails;
      items?: CartItem[];
      totals?: ReturnType<typeof calculateTotals>;
      paymentStatus?: PaymentStatus;
      stripeSessionId?: string;
      amountPaid?: number;
      invoiceStatus?: string;
    };
  } catch {
    return null;
  }
}

async function ensurePartner(input: CreateOrderInput) {
  if (input.partnerId) return input.partnerId;

  const existing = await odooSearchRead<{ id: number }>(
    "res.partner",
    [["email", "=", input.customer.email]],
    ["id"],
    { limit: 1 },
  );
  if (existing.length) return existing[0].id;

  return odooCreate("res.partner", {
    name: input.customer.name,
    email: input.customer.email,
    phone: input.customer.phone,
    is_company: Boolean(input.customer.company),
    vat: input.customer.rfc || false,
    street: input.customer.address || false,
    city: input.customer.city || false,
    zip: input.customer.zip || false,
    customer_rank: 1,
  });
}

async function findIvaTaxId() {
  const configured = process.env.ODOO_IVA_TAX_ID
    ? Number(process.env.ODOO_IVA_TAX_ID)
    : null;
  if (configured) return configured;

  const taxes = await odooSearchRead<{ id: number }>(
    "account.tax",
    [
      ["type_tax_use", "=", "sale"],
      ["amount_type", "=", "percent"],
      ["amount", "=", 16],
    ],
    ["id"],
    { limit: 1 },
  );
  if (!taxes.length) {
    throw new OdooError(
      "No se encontró el impuesto IVA 16% de venta en Odoo. Configúralo o define ODOO_IVA_TAX_ID.",
    );
  }
  return taxes[0].id;
}

async function createOdooInvoice(
  orderId: number,
  orderName: string,
  partnerId: number,
  input: CreateOrderInput,
  taxId: number,
) {
  try {
    const existing = await odooSearchRead<{ id: number }>(
      "account.move",
      [
        ["invoice_origin", "=", orderName],
        ["move_type", "=", "out_invoice"],
      ],
      ["id"],
      { limit: 1 },
    );
    if (existing.length) return existing[0].id;

    const productRecords = await odooSearchRead<{
      id: number;
      default_code: string | false;
    }>(
      "product.product",
      [["default_code", "in", input.items.map((item) => item.sku)]],
      ["id", "default_code"],
    );
    const productBySku = new Map(
      productRecords.map((record) => [String(record.default_code), record.id]),
    );

    const invoiceId = await odooCreate("account.move", {
      move_type: "out_invoice",
      partner_id: partnerId,
      invoice_origin: orderName,
      invoice_date: new Date().toISOString().slice(0, 10),
      invoice_line_ids: input.items.map((item) => {
        const quantity =
          item.kind === "staff"
            ? item.quantity * Math.max(1, item.hours ?? 4)
            : item.quantity;
        return [
          0,
          0,
          {
            product_id: productBySku.get(item.sku) ?? false,
            name:
              item.kind === "staff"
                ? `${item.name} (${item.hours ?? 4} h)`
                : item.name,
            quantity,
            price_unit: item.unitPrice,
            tax_ids: [[6, 0, [taxId]]],
          },
        ];
      }),
    });
    await odooAction("account.move", "action_post", [invoiceId]);
    return invoiceId;
  } catch (error) {
    console.error("[Odoo] No se pudo crear la factura:", error);
    return null;
  }
}

async function createOdooSaleOrder(
  input: CreateOrderInput,
  totals: ReturnType<typeof calculateTotals>,
): Promise<Order> {
  const existing = await odooSearchRead<OdooSaleOrder>(
    "sale.order",
    [["client_order_ref", "=", input.ref]],
    [
      "id",
      "name",
      "partner_id",
      "amount_total",
      "amount_tax",
      "amount_untaxed",
      "state",
      "date_order",
      "commitment_date",
      "client_order_ref",
      "note",
      "invoice_status",
    ],
    { limit: 1 },
  );
  if (existing[0]) {
    return {
      ...mapSaleOrder(existing[0]),
      customer: input.customer,
      event: input.event,
      items: input.items.map((item) => ({
        sku: item.sku,
        name: item.name,
        kind: item.kind,
        unitPrice: item.unitPrice,
        quantity: item.quantity,
        hours: item.hours,
        total: lineTotal(item),
      })),
      subtotal: totals.subtotal,
      tax: totals.tax,
      total: totals.total,
      deposit: totals.deposit,
    };
  }

  const productRecords = await odooSearchRead<{
    id: number;
    default_code: string | false;
  }>(
    "product.product",
    [["default_code", "in", input.items.map((item) => item.sku)]],
    ["id", "default_code"],
  );
  const productBySku = new Map(
    productRecords.map((record) => [String(record.default_code), record.id]),
  );
  const missing = input.items
    .map((item) => item.sku)
    .filter((sku) => !productBySku.has(sku));
  if (missing.length) {
    throw new OdooError(
      `Faltan productos en Odoo con estos SKU: ${missing.join(", ")}. Créalos o sincroniza el catálogo.`,
    );
  }

  const partnerId = await ensurePartner(input);
  const taxId = await findIvaTaxId();

  const buildOrderLines = (taxField: "tax_id" | "tax_ids") =>
    input.items.map((item) => {
      const quantity =
        item.kind === "staff"
          ? item.quantity * Math.max(1, item.hours ?? 4)
          : item.quantity;
      return [
        0,
        0,
        {
          product_id: productBySku.get(item.sku),
          name:
            item.kind === "staff"
              ? `${item.name} (${item.hours ?? 4} h)`
              : item.name,
          product_uom_qty: quantity,
          price_unit: item.unitPrice,
          [taxField]: [[6, 0, [taxId]]],
        },
      ];
    });

  const orderPayload = {
    partner_id: partnerId,
    commitment_date: `${input.event.date} ${input.event.startTime}:00`,
    client_order_ref: input.ref,
    origin: "EventosPro",
    note: notePayload(input, totals),
  };

  let orderId: number;
  try {
    orderId = await odooCreate("sale.order", {
      ...orderPayload,
      order_line: buildOrderLines("tax_id"),
    });
  } catch (error) {
    // Odoo 20 renombró tax_id a tax_ids en sale.order.line.
    if (error instanceof OdooError && /tax_id/i.test(error.message)) {
      orderId = await odooCreate("sale.order", {
        ...orderPayload,
        order_line: buildOrderLines("tax_ids"),
      });
    } else {
      throw error;
    }
  }

  await odooAction("sale.order", "action_confirm", [orderId]);
  const [record] = await odooRead<OdooSaleOrder>(
    "sale.order",
    [orderId],
    [
      "id",
      "name",
      "partner_id",
      "amount_total",
      "amount_tax",
      "amount_untaxed",
      "state",
      "date_order",
      "commitment_date",
      "client_order_ref",
      "note",
      "invoice_status",
    ],
  );

  const difference = Math.abs(Number(record.amount_total) - totals.total);
  if (difference > 2) {
    await odooAction("sale.order", "action_cancel", [orderId]).catch(() => null);
    throw new OdooError(
      `El total de Odoo (${record.amount_total}) no coincide con el total de EventosPro (${totals.total}). Revisa impuestos y precios en Odoo.`,
    );
  }

  const invoiceId = await createOdooInvoice(
    orderId,
    record.name,
    partnerId,
    input,
    taxId,
  );

  return {
    id: crypto.randomUUID(),
    ref: input.ref,
    status: "confirmed",
    paymentStatus: "pending",
    paymentOption: input.paymentOption,
    customer: input.customer,
    event: input.event,
    items: input.items.map((item) => ({
      sku: item.sku,
      name: item.name,
      kind: item.kind,
      unitPrice: item.unitPrice,
      quantity: item.quantity,
      hours: item.hours,
      total: lineTotal(item),
    })),
    subtotal: totals.subtotal,
    tax: totals.tax,
    total: totals.total,
    deposit: totals.deposit,
    amountPaid: 0,
    currency: "MXN",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    odooId: orderId,
    odooName: record.name,
    invoiceStatus: invoiceId ? "posted" : "pending",
    notes: input.notes,
    demo: false,
  };
}

export async function createOrder(input: CreateOrderInput): Promise<Order> {
  const subtotal = input.items.reduce((sum, item) => sum + lineTotal(item), 0);
  const totals = calculateTotals(subtotal);

  if (isDemoMode()) {
    const order: Order = {
      id: crypto.randomUUID(),
      ref: input.ref,
      status: "confirmed",
      paymentStatus: "pending",
      paymentOption: input.paymentOption,
      customer: input.customer,
      event: input.event,
      items: input.items.map((item) => ({
        sku: item.sku,
        name: item.name,
        kind: item.kind,
        unitPrice: item.unitPrice,
        quantity: item.quantity,
        hours: item.kind === "staff" ? item.hours ?? 4 : undefined,
        total: lineTotal(item),
      })),
      subtotal: totals.subtotal,
      tax: totals.tax,
      total: totals.total,
      deposit: totals.deposit,
      amountPaid: 0,
      currency: "MXN",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      notes: input.notes,
      demo: true,
    };
    return addDemoOrder(order);
  }

  return createOdooSaleOrder(input, totals);
}

function mapSaleOrder(record: OdooSaleOrder): Order {
  const meta = parseNote(record.note);
  const event: EventDetails = meta?.event ?? {
    type: "boda",
    date: record.commitment_date
      ? String(record.commitment_date).slice(0, 10)
      : "",
    startTime: "18:00",
    endTime: "23:00",
    guests: 0,
    city: "Ciudad de México",
    venue: "",
    notes: "",
  };
  const totals = meta?.totals ?? {
    subtotal: Number(record.amount_untaxed),
    tax: Number(record.amount_tax),
    total: Number(record.amount_total),
    deposit: Math.round(Number(record.amount_total) * 0.5),
    balance: Math.round(Number(record.amount_total) * 0.5),
  };
  const status: OrderStatus =
    record.state === "cancel"
      ? "cancelled"
      : record.state === "done"
        ? "completed"
        : record.state === "sale"
          ? "confirmed"
          : "draft";
  const paymentStatus = meta?.paymentStatus ?? "pending";
  const amountPaid =
    meta?.amountPaid ??
    (paymentStatus === "paid"
      ? totals.total
      : paymentStatus === "deposit_paid"
        ? totals.deposit
        : 0);

  return {
    id: String(record.id),
    ref: record.client_order_ref || record.name,
    status,
    paymentStatus,
    paymentOption: meta?.items ? "deposit" : "deposit",
    customer: {
      name: record.partner_id ? String(record.partner_id[1]) : "Cliente",
      email: "",
      phone: "",
    },
    event,
    items:
      meta?.items?.map((item) => ({
        sku: item.sku,
        name: item.name,
        kind: item.kind,
        unitPrice: item.unitPrice,
        quantity: item.quantity,
        hours: item.hours,
        total: lineTotal(item),
      })) ?? [],
    subtotal: totals.subtotal,
    tax: totals.tax,
    total: totals.total,
    deposit: totals.deposit,
    amountPaid,
    currency: "MXN",
    createdAt: new Date(
      `${record.date_order.replace(" ", "T")}Z`,
    ).toISOString(),
    updatedAt: new Date().toISOString(),
    odooId: record.id,
    odooName: record.name,
    invoiceStatus: record.invoice_status || undefined,
    notes: record.note || undefined,
    demo: false,
  };
}

export async function getOrderByRef(ref: string): Promise<Order | null> {
  if (isDemoMode()) return getDemoOrderByRef(ref);
  const records = await odooSearchRead<OdooSaleOrder>(
    "sale.order",
    [
      "|",
      ["client_order_ref", "=", ref],
      ["name", "=", ref],
    ],
    [
      "id",
      "name",
      "partner_id",
      "amount_total",
      "amount_tax",
      "amount_untaxed",
      "state",
      "date_order",
      "commitment_date",
      "client_order_ref",
      "note",
      "invoice_status",
    ],
    { limit: 1 },
  );
  return records[0] ? mapSaleOrder(records[0]) : null;
}

export async function getOrdersByCustomer(email: string, partnerId?: number) {
  if (isDemoMode()) return getDemoOrdersByEmail(email);
  const domain = partnerId
    ? [["partner_id", "=", partnerId]]
    : [["partner_id.email", "=", email]];
  const records = await odooSearchRead<OdooSaleOrder>(
    "sale.order",
    domain,
    [
      "id",
      "name",
      "partner_id",
      "amount_total",
      "amount_tax",
      "amount_untaxed",
      "state",
      "date_order",
      "commitment_date",
      "client_order_ref",
      "note",
      "invoice_status",
    ],
    { limit: 100, order: "date_order desc" },
  );
  return records.map(mapSaleOrder);
}

export async function getAllOrders() {
  if (isDemoMode()) return getDemoOrders();
  const records = await odooSearchRead<OdooSaleOrder>(
    "sale.order",
    [],
    [
      "id",
      "name",
      "partner_id",
      "amount_total",
      "amount_tax",
      "amount_untaxed",
      "state",
      "date_order",
      "commitment_date",
      "client_order_ref",
      "note",
      "invoice_status",
    ],
    { limit: 100, order: "date_order desc" },
  );
  return records.map(mapSaleOrder);
}

export async function markOrderPaid(
  ref: string,
  data: {
    stripeSessionId: string;
    amountPaid: number;
    paymentStatus: PaymentStatus;
    eventId?: string;
  },
) {
  if (isDemoMode()) {
    return updateDemoOrder(ref, {
      paymentStatus: data.paymentStatus,
      amountPaid: data.amountPaid,
      stripeSessionId: data.stripeSessionId,
      status: "confirmed",
      updatedAt: new Date().toISOString(),
    });
  }

  const records = await odooSearchRead<OdooSaleOrder>(
    "sale.order",
    [["client_order_ref", "=", ref]],
    ["id", "name", "note", "partner_id"],
    { limit: 1 },
  );
  const record = records[0];
  if (!record) throw new OdooError(`Pedido ${ref} no encontrado en Odoo.`);

  const meta = parseNote(record.note) ?? {};
  if (
    meta.stripeSessionId === data.stripeSessionId &&
    meta.paymentStatus === data.paymentStatus
  ) {
    return getOrderByRef(ref);
  }
  const updated = {
    ...meta,
    paymentStatus: data.paymentStatus,
    stripeSessionId: data.stripeSessionId,
    amountPaid: data.amountPaid,
    paymentEventId: data.eventId,
  };
  const readable = String(record.note ?? "").replace(
    /\[eventospro\][\s\S]*$/,
    "",
  );
  await odooWrite("sale.order", [record.id], {
    note: `${readable}[eventospro]${JSON.stringify(updated)}`,
  });

  await recordOdooPayment(record, data.amountPaid, data.stripeSessionId);
  return getOrderByRef(ref);
}

async function recordOdooPayment(
  order: OdooSaleOrder,
  amount: number,
  stripeSessionId: string,
) {
  try {
    const journals = await odooSearchRead<{ id: number }>(
      "account.journal",
      [["type", "=", "bank"]],
      ["id"],
      { limit: 1 },
    );
    if (!journals.length) return;
    const paymentId = await odooCreate("account.payment", {
      payment_type: "inbound",
      partner_type: "customer",
      partner_id: order.partner_id ? order.partner_id[0] : false,
      amount,
      journal_id: journals[0].id,
      payment_reference: `Stripe ${stripeSessionId}`,
      memo: `EventosPro · ${order.name}`,
      date: new Date().toISOString().slice(0, 10),
    });
    await odooAction("account.payment", "action_post", [paymentId]);
  } catch (error) {
    console.error("[Odoo] No se pudo registrar el pago:", error);
  }
}

export async function updateOrderStatus(ref: string, status: OrderStatus) {
  if (isDemoMode()) {
    return updateDemoOrder(ref, { status });
  }
  const records = await odooSearchRead<{ id: number }>(
    "sale.order",
    [["client_order_ref", "=", ref]],
    ["id"],
    { limit: 1 },
  );
  if (!records.length) throw new OdooError("Pedido no encontrado en Odoo.");
  const id = records[0].id;
  if (status === "confirmed") {
    await odooAction("sale.order", "action_confirm", [id]);
  } else if (status === "cancelled") {
    await odooAction("sale.order", "action_cancel", [id]);
  } else {
    await odooWrite("sale.order", [id], {
      note: `[eventospro-status]${status}`,
    });
  }
  return getOrderByRef(ref);
}

export async function createLead(input: Omit<Lead, "id" | "createdAt" | "status">) {
  if (isDemoMode()) {
    return addDemoLead({
      ...input,
      id: crypto.randomUUID(),
      status: "new",
      createdAt: new Date().toISOString(),
    });
  }

  const id = await odooCreate("crm.lead", {
    name: `${input.eventType} · ${input.name}`,
    contact_name: input.name,
    email_from: input.email,
    phone: input.phone,
    description: input.message,
    type: "opportunity",
    expected_revenue: input.budget || 0,
  });
  return {
    ...input,
    id: String(id),
    status: "new" as LeadStatus,
    createdAt: new Date().toISOString(),
    odooId: id,
  };
}

export async function getAllLeads() {
  if (isDemoMode()) return getDemoLeads();
  const records = await odooSearchRead<OdooLead>(
    "crm.lead",
    [],
    [
      "id",
      "name",
      "contact_name",
      "email_from",
      "phone",
      "description",
      "type",
      "stage_id",
      "create_date",
      "expected_revenue",
    ],
    { limit: 100, order: "create_date desc" },
  );
  return records.map((record): Lead => {
    const stage = record.stage_id ? record.stage_id[1].toLowerCase() : "";
    const status: LeadStatus = stage.includes("won") || stage.includes("ganado")
      ? "won"
      : stage.includes("lost") || stage.includes("perdido")
        ? "lost"
        : stage.includes("quote") || stage.includes("cotiz")
          ? "quoted"
          : stage.includes("contact") || stage.includes("contactado")
            ? "contacted"
            : "new";
    return {
      id: String(record.id),
      name: record.contact_name || record.name,
      email: record.email_from || "",
      phone: record.phone || "",
      eventType: "evento",
      message: record.description || "",
      source: "Odoo CRM",
      status,
      createdAt: new Date(
        `${record.create_date.replace(" ", "T")}Z`,
      ).toISOString(),
      budget: record.expected_revenue,
      odooId: record.id,
    };
  });
}

export async function updateLeadStatus(id: string, status: LeadStatus) {
  if (isDemoMode()) {
    const { updateDemoLead } = await import("@/lib/demo-store");
    return updateDemoLead(id, status);
  }

  const stageNames: Record<LeadStatus, string[]> = {
    new: ["new", "nuevo"],
    contacted: ["contacted", "contactado"],
    quoted: ["quotation", "cotización", "cotizacion", "quoted"],
    won: ["won", "ganado"],
    lost: ["lost", "perdido"],
  };
  const names = stageNames[status];
  let stageId: number | null = null;
  for (const name of names) {
    const stages = await odooSearchRead<{ id: number }>(
      "crm.stage",
      [["name", "ilike", name]],
      ["id"],
      { limit: 1 },
    );
    if (stages.length) {
      stageId = stages[0].id;
      break;
    }
  }
  if (!stageId) {
    throw new OdooError(
      `No se encontró una etapa de CRM para el estado "${status}". Crea la etapa en Odoo.`,
    );
  }
  await odooWrite("crm.lead", [Number(id)], { stage_id: stageId });
  return { id, status };
}

export async function getInventory(): Promise<InventoryItem[]> {
  if (isDemoMode()) return getDemoInventory();
  const records = await odooSearchRead<OdooProduct>(
    "product.product",
    [
      ["sale_ok", "=", true],
      ["type", "=", "consu"],
    ],
    [
      "id",
      "name",
      "default_code",
      "categ_id",
      "qty_available",
      "free_qty",
    ],
    { limit: 200, order: "name asc" },
  );
  return records.map((record) => {
    const stock = Math.round(record.qty_available ?? 0);
    const available = Math.round(record.free_qty ?? stock);
    const local = catalog.find((item) => item.sku === record.default_code);
    return {
      sku: record.default_code || `ODOO-${record.id}`,
      name: record.name,
      category: record.categ_id ? record.categ_id[1] : "Odoo",
      stock,
      reserved: Math.max(0, stock - available),
      available,
      reorder: Math.max(4, Math.round(stock * 0.15)),
      unit: local?.unit ?? "pieza",
      image: local?.image,
    };
  });
}

export async function getInvoices(): Promise<Invoice[]> {
  if (isDemoMode()) return getDemoInvoices();
  const records = await odooSearchRead<OdooInvoice>(
    "account.move",
    [["move_type", "=", "out_invoice"]],
    [
      "id",
      "name",
      "partner_id",
      "invoice_date",
      "invoice_date_due",
      "amount_total",
      "state",
      "payment_state",
    ],
    { limit: 100, order: "invoice_date desc" },
  );
  return records.map((record) => {
    const status: Invoice["status"] =
      record.payment_state === "paid"
        ? "paid"
        : record.state === "draft"
          ? "draft"
          : record.state === "cancel"
            ? "cancelled"
            : record.invoice_date_due &&
                record.invoice_date_due < new Date().toISOString().slice(0, 10)
              ? "overdue"
              : "posted";
    return {
      id: String(record.id),
      number: record.name,
      customer: record.partner_id ? String(record.partner_id[1]) : "Cliente",
      date: record.invoice_date || "",
      dueDate: record.invoice_date_due || "",
      total: Number(record.amount_total),
      status,
    };
  });
}

export async function getCustomers() {
  if (isDemoMode()) return getDemoCustomers();
  const records = await odooSearchRead<OdooPartner>(
    "res.partner",
    [["customer_rank", ">", 0]],
    ["id", "name", "email", "phone", "city", "create_date", "sale_order_count"],
    { limit: 100, order: "create_date desc" },
  );
  return records.map((record) => ({
    name: record.name,
    email: record.email || "",
    phone: record.phone || "",
    orders: record.sale_order_count ?? 0,
    totalSpent: 0,
    lastOrder: record.create_date,
    company: undefined,
  }));
}

export async function getOdooEmployees() {
  if (isDemoMode()) {
    return demoStaff.map((member) => ({
      id: member.id,
      name: member.name,
      job: member.role ?? "Staff",
      email: "",
      department: member.category,
    }));
  }
  try {
    const records = await odooSearchRead<{
      id: number;
      name: string;
      job_title: string | false;
      work_email: string | false;
      department_id: [number, string] | false;
    }>(
      "hr.employee",
      [],
      ["id", "name", "job_title", "work_email", "department_id"],
      { limit: 100, order: "name asc" },
    );
    return records.map((record) => ({
      id: String(record.id),
      name: record.name,
      job: record.job_title || "Colaborador",
      email: record.work_email || "",
      department: record.department_id ? record.department_id[1] : "General",
    }));
  } catch (error) {
    console.error("[Odoo] No se pudieron leer empleados:", error);
    return demoStaff.map((member) => ({
      id: member.id,
      name: member.name,
      job: member.role ?? "Staff",
      email: "",
      department: member.category,
    }));
  }
}

export async function getCustomerOrdersForAdmin(limit = 6) {
  const orders = await getAllOrders();
  return orders.slice(0, limit);
}

export async function getProductsForAdmin() {
  return getCatalogItems();
}

export { products, demoStaff };

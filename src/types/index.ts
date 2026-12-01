export type ItemKind = "package" | "product" | "service" | "staff";

export type CatalogItem = {
  id: string;
  sku: string;
  kind: ItemKind;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  price: number;
  compareAt?: number;
  unit: string;
  unitLabel: string;
  image: string;
  gallery?: string[];
  category: string;
  eventTypes: string[];
  tags: string[];
  includes?: string[];
  minGuests?: number;
  duration?: string;
  stock?: number;
  rating?: number;
  reviews?: number;
  featured?: boolean;
  role?: string;
  experience?: string;
  languages?: string[];
  skills?: string[];
  odooId?: number;
};

export type EventType = {
  id: string;
  name: string;
  shortName: string;
  description: string;
  image: string;
  accent: string;
  icon: string;
};

export type EventDetails = {
  type: string;
  date: string;
  startTime: string;
  endTime: string;
  guests: number;
  city: string;
  venue: string;
  notes: string;
};

export type CartItem = {
  sku: string;
  name: string;
  kind: ItemKind;
  unitPrice: number;
  unit: string;
  quantity: number;
  hours?: number;
  image: string;
  slug: string;
};

export type CustomerInfo = {
  name: string;
  email: string;
  phone: string;
  company?: string;
  rfc?: string;
  address?: string;
  city?: string;
  state?: string;
  zip?: string;
};

export type OrderItem = {
  sku: string;
  name: string;
  kind: ItemKind;
  unitPrice: number;
  quantity: number;
  hours?: number;
  total: number;
};

export type PaymentStatus =
  | "pending"
  | "paid"
  | "deposit_paid"
  | "failed"
  | "refunded";

export type OrderStatus =
  | "draft"
  | "confirmed"
  | "in_progress"
  | "completed"
  | "cancelled";

export type Order = {
  id: string;
  ref: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentOption: "deposit" | "full";
  customer: CustomerInfo;
  event: EventDetails;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  total: number;
  deposit: number;
  amountPaid: number;
  currency: "MXN";
  createdAt: string;
  updatedAt: string;
  stripeSessionId?: string;
  odooId?: number;
  odooName?: string;
  invoiceStatus?: string;
  notes?: string;
  demo?: boolean;
};

export type LeadStatus = "new" | "contacted" | "quoted" | "won" | "lost";

export type Lead = {
  id: string;
  name: string;
  email: string;
  phone: string;
  eventType: string;
  eventDate?: string;
  guests?: number;
  budget?: number;
  message: string;
  source: string;
  status: LeadStatus;
  createdAt: string;
  odooId?: number;
};

export type SessionUser = {
  odooUid: number;
  partnerId: number;
  email: string;
  name: string;
  role: "customer" | "admin";
  demo?: boolean;
};

export type PricingConfig = {
  taxRate: number;
  depositPercent: number;
  currency: "MXN";
};

export type Totals = {
  subtotal: number;
  tax: number;
  total: number;
  deposit: number;
  balance: number;
};

export type InventoryItem = {
  sku: string;
  name: string;
  category: string;
  stock: number;
  reserved: number;
  available: number;
  reorder: number;
  unit: string;
  image?: string;
};

export type Invoice = {
  id: string;
  number: string;
  customer: string;
  date: string;
  dueDate: string;
  total: number;
  status: "draft" | "posted" | "paid" | "overdue" | "cancelled";
};

export type DashboardData = {
  revenue: number;
  orders: number;
  avgTicket: number;
  leads: number;
  upcomingEvents: number;
  lowStock: InventoryItem[];
  recentOrders: Order[];
  recentLeads: Lead[];
  monthlyRevenue: { month: string; value: number }[];
};

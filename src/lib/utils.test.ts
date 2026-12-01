import { describe, expect, it } from "vitest";
import {
  calculateTotals,
  cartSubtotal,
  formatCurrency,
  getInitials,
  lineTotal,
  maskSecret,
  toOrderItems,
} from "./utils";
import type { CartItem } from "@/types";

const packageItem: CartItem = {
  sku: "PKG-BODA",
  name: "Boda de Ensueño",
  kind: "package",
  unitPrice: 129900,
  unit: "evento",
  quantity: 1,
  image: "/x.jpg",
  slug: "boda",
};

const staffItem: CartItem = {
  sku: "STF-MESERO",
  name: "Mesero",
  kind: "staff",
  unitPrice: 280,
  unit: "hora",
  quantity: 4,
  hours: 6,
  image: "/x.jpg",
  slug: "mesero",
};

describe("pricing", () => {
  it("calcula el total de una línea normal", () => {
    expect(lineTotal(packageItem)).toBe(129900);
  });

  it("multiplica por horas cuando es personal", () => {
    expect(lineTotal(staffItem)).toBe(6720);
  });

  it("calcula subtotal del carrito", () => {
    expect(cartSubtotal([packageItem, staffItem])).toBe(136620);
  });

  it("calcula IVA 16% y anticipo 50%", () => {
    const totals = calculateTotals(10000);
    expect(totals.subtotal).toBe(10000);
    expect(totals.tax).toBe(1600);
    expect(totals.total).toBe(11600);
    expect(totals.deposit).toBe(5800);
    expect(totals.balance).toBe(5800);
  });

  it("convierte líneas de carrito a partidas de pedido", () => {
    const [orderItem] = toOrderItems([staffItem]);
    expect(orderItem.total).toBe(6720);
    expect(orderItem.hours).toBe(6);
  });
});

describe("helpers", () => {
  it("genera iniciales", () => {
    expect(getInitials("Erika Ortega")).toBe("EO");
  });

  it("enmascara secretos", () => {
    expect(maskSecret("rk_test_1234567890")).toBe("rk_t••••7890");
    expect(maskSecret("")).toBe("No configurado");
  });

  it("formatea moneda MXN", () => {
    expect(formatCurrency(129900)).toContain("129,900");
  });
});

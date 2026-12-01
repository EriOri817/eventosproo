import { describe, expect, it } from "vitest";
import {
  checkoutSchema,
  leadSchema,
  loginSchema,
  registerSchema,
} from "./validation";

const future = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);

const validCheckout = {
  customer: {
    name: "Mariana López",
    email: "mariana@example.com",
    phone: "5512345678",
    rfc: "LOMA900101ABC",
    company: "",
    address: "",
    city: "CDMX",
    state: "CDMX",
    zip: "01000",
  },
  event: {
    type: "boda",
    date: future,
    startTime: "18:00",
    endTime: "23:00",
    guests: 120,
    city: "CDMX",
    venue: "Hacienda",
    notes: "",
  },
  items: [
    {
      sku: "PKG-BODA",
      name: "Boda de Ensueño",
      kind: "package",
      unitPrice: 129900,
      unit: "evento",
      quantity: 1,
      image: "/x.jpg",
      slug: "boda",
    },
  ],
  paymentOption: "deposit",
  notes: "",
};

describe("checkoutSchema", () => {
  it("acepta un checkout válido", () => {
    expect(checkoutSchema.safeParse(validCheckout).success).toBe(true);
  });

  it("rechaza fechas pasadas", () => {
    const result = checkoutSchema.safeParse({
      ...validCheckout,
      event: { ...validCheckout.event, date: "2020-01-01" },
    });
    expect(result.success).toBe(false);
  });

  it("rechaza carrito vacío", () => {
    const result = checkoutSchema.safeParse({
      ...validCheckout,
      items: [],
    });
    expect(result.success).toBe(false);
  });

  it("rechaza RFC inválido", () => {
    const result = checkoutSchema.safeParse({
      ...validCheckout,
      customer: { ...validCheckout.customer, rfc: "123" },
    });
    expect(result.success).toBe(false);
  });
});

describe("auth schemas", () => {
  it("acepta login válido", () => {
    expect(loginSchema.safeParse({ email: "a@b.com", password: "x" }).success).toBe(
      true,
    );
  });

  it("rechaza contraseña débil al registrarse", () => {
    expect(
      registerSchema.safeParse({
        name: "Ana",
        email: "ana@example.com",
        password: "12345678",
      }).success,
    ).toBe(false);
  });

  it("acepta contraseña fuerte", () => {
    expect(
      registerSchema.safeParse({
        name: "Ana",
        email: "ana@example.com",
        password: "Eventos123",
      }).success,
    ).toBe(true);
  });
});

describe("leadSchema", () => {
  it("acepta un lead válido", () => {
    expect(
      leadSchema.safeParse({
        name: "Ana",
        email: "ana@example.com",
        phone: "5512345678",
        eventType: "boda",
        message: "Quiero una boda",
      }).success,
    ).toBe(true);
  });
});

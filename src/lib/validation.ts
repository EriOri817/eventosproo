import { z } from "zod";

export const eventDetailSchema = z.object({
  type: z.string().min(1, "Selecciona un tipo de evento."),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Selecciona una fecha válida.")
    .refine((value) => value >= new Date().toISOString().slice(0, 10), {
      message: "La fecha debe ser hoy o posterior.",
    }),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, "Hora de inicio inválida."),
  endTime: z.string().regex(/^\d{2}:\d{2}$/, "Hora de fin inválida."),
  guests: z.coerce.number().int().min(10, "Mínimo 10 invitados.").max(1000),
  city: z.string().min(2, "Indica la ciudad."),
  venue: z.string().max(200).optional().default(""),
  notes: z.string().max(1000).optional().default(""),
});

export const customerSchema = z.object({
  name: z.string().min(2, "Escribe tu nombre completo.").max(120),
  email: z.string().email("Correo electrónico inválido."),
  phone: z
    .string()
    .min(8, "Escribe un teléfono de contacto.")
    .max(25)
    .regex(/^[+()\d\s-]+$/, "Teléfono inválido."),
  company: z.string().max(120).optional().default(""),
  rfc: z
    .string()
    .max(13)
    .optional()
    .default("")
    .refine(
      (value) => !value || /^[A-ZÑ&]{3,4}\d{6}[A-Z0-9]{3}$/i.test(value),
      "RFC inválido.",
    ),
  address: z.string().max(250).optional().default(""),
  city: z.string().max(100).optional().default(""),
  state: z.string().max(100).optional().default(""),
  zip: z.string().max(10).optional().default(""),
});

export const cartItemSchema = z.object({
  sku: z.string().min(1),
  name: z.string().min(1),
  kind: z.enum(["package", "product", "service", "staff"]),
  unitPrice: z.coerce.number().nonnegative(),
  unit: z.string().min(1),
  quantity: z.coerce.number().int().min(1).max(999),
  hours: z.coerce.number().int().min(1).max(24).optional(),
  image: z.string().min(1),
  slug: z.string().min(1),
});

export const checkoutSchema = z.object({
  customer: customerSchema,
  event: eventDetailSchema,
  items: z.array(cartItemSchema).min(1, "El carrito está vacío."),
  paymentOption: z.enum(["deposit", "full"]),
  clientOrderId: z.string().max(80).optional(),
  notes: z.string().max(1000).optional().default(""),
  partnerId: z.number().int().positive().optional(),
});

export const leadSchema = z.object({
  name: z.string().min(2, "Escribe tu nombre."),
  email: z.string().email("Correo inválido."),
  phone: z.string().min(8, "Teléfono inválido."),
  eventType: z.string().min(1, "Selecciona el tipo de evento."),
  eventDate: z.string().optional().default(""),
  guests: z.coerce.number().int().min(1).max(1000).optional(),
  budget: z.coerce.number().nonnegative().optional(),
  message: z.string().min(5, "Cuéntanos un poco más de tu evento."),
  source: z.string().max(80).optional().default("Sitio web"),
});

export const loginSchema = z.object({
  email: z.string().email("Correo inválido."),
  password: z.string().min(1, "Escribe tu contraseña."),
  next: z.string().optional(),
});

export const registerSchema = z.object({
  name: z.string().min(2, "Escribe tu nombre."),
  email: z.string().email("Correo inválido."),
  phone: z.string().min(8, "Teléfono inválido.").optional().or(z.literal("")),
  password: z
    .string()
    .min(8, "La contraseña debe tener al menos 8 caracteres.")
    .regex(/[A-Z]/, "Incluye al menos una mayúscula.")
    .regex(/[0-9]/, "Incluye al menos un número."),
});

export const profileSchema = z.object({
  name: z.string().min(2, "Escribe tu nombre."),
  phone: z.string().min(8, "Teléfono inválido."),
  address: z.string().max(250).optional().default(""),
  city: z.string().max(100).optional().default(""),
  state: z.string().max(100).optional().default(""),
  zip: z.string().max(10).optional().default(""),
  rfc: z.string().max(13).optional().default(""),
});

export const contactSchema = z.object({
  name: z.string().min(2, "Escribe tu nombre."),
  email: z.string().email("Correo inválido."),
  phone: z.string().min(8, "Teléfono inválido."),
  eventType: z.string().min(1),
  eventDate: z.string().optional().default(""),
  guests: z.coerce.number().int().min(1).max(1000).optional(),
  message: z.string().min(5, "Cuéntanos sobre tu evento."),
});

export function zodMessage(error: z.ZodError) {
  return error.issues[0]?.message ?? "Revisa los datos del formulario.";
}

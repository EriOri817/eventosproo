export const siteConfig = {
  name: "EventosPro",
  legalName: "EventosPro Experiencias S.A. de C.V.",
  tagline: "Momentos que se sienten, eventos que se recuerdan.",
  description:
    "Paquetes, mobiliario, servicios y personal para bodas, XV años, eventos corporativos y celebraciones inolvidables en México.",
  url:
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
    "http://localhost:3000",
  email: "hola@eventospro.mx",
  phone: "+52 55 1234 5678",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP ?? "525512345678",
  address: "Ciudad de México, México",
  coverage: "CDMX, Estado de México y destinos seleccionados",
  currency: "MXN",
  taxRate: 0.16,
  depositPercent: 50,
  social: {
    instagram: "https://instagram.com",
    facebook: "https://facebook.com",
    tiktok: "https://tiktok.com",
    pinterest: "https://pinterest.com",
  },
} as const;

export const navLinks = [
  { href: "/paquetes", label: "Paquetes" },
  { href: "/productos", label: "Productos" },
  { href: "/servicios", label: "Servicios" },
  { href: "/personal", label: "Personal" },
  { href: "/galeria", label: "Galería" },
  { href: "/contacto", label: "Contacto" },
] as const;

export const adminNav = [
  { href: "/admin", label: "Dashboard", icon: "LayoutDashboard" },
  { href: "/admin/pedidos", label: "Pedidos", icon: "ShoppingBag" },
  { href: "/admin/crm", label: "CRM", icon: "UsersRound" },
  { href: "/admin/inventario", label: "Inventario", icon: "Boxes" },
  { href: "/admin/logistica", label: "Logística", icon: "Truck" },
  { href: "/admin/personal", label: "Personal", icon: "BadgeCheck" },
  { href: "/admin/clientes", label: "Clientes", icon: "Contact" },
  { href: "/admin/catalogo", label: "Catálogo", icon: "PackageSearch" },
  { href: "/admin/facturas", label: "Facturas", icon: "ReceiptText" },
  { href: "/admin/integraciones", label: "Integraciones", icon: "PlugZap" },
  { href: "/admin/configuracion", label: "Configuración", icon: "Settings" },
] as const;

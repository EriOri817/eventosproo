# Arquitectura de EventosPro

## Visión general

EventosPro es un negocio electrónico B2C de servicios de eventos. El sitio permite descubrir, configurar, cotizar y pagar un evento. La operación se apoya en Odoo ERP para catálogo, clientes, ventas, inventario, CRM y facturación.

```text
┌──────────────────────────────────────────────────────────────┐
│ Presentación                                                  │
│ Next.js App Router · Tailwind · componentes site/admin       │
└───────────────┬──────────────────────────────────────────────┘
                │ Server Components / Actions / Route Handlers
┌───────────────▼──────────────────────────────────────────────┐
│ Negocio                                                       │
│ Carrito · precios · IVA · anticipo · checkout · leads         │
│ Sesión JWT · roles · rate limiting · validación Zod           │
└───────────────┬───────────────────────────┬──────────────────┘
                │                           │
┌───────────────▼──────────────┐  ┌─────────▼──────────────────┐
│ Datos                        │  │ Integraciones              │
│ Odoo repository              │  │ Stripe Checkout/Webhook    │
│ Demo store (modo local)      │  │ API v1 + webhook Odoo      │
└───────────────┬──────────────┘  └─────────┬──────────────────┘
                │                           │
        ┌───────▼────────┐          ┌───────▼────────┐
        │ Odoo Online    │          │ Stripe         │
        │ ERP/CRM/SCM    │          │ Pagos MXN      │
        └────────────────┘          └────────────────┘
```

## Capas del temario

### Capa de presentación
- `src/app/(site)`: sitio público.
- `src/app/admin`: panel administrativo.
- `src/components`: diseño, tarjetas, carrito, checkout, cuentas, admin.
- Tailwind 4, tipografías, animaciones y diseño responsive.
- Server Components para datos; Client Components para carrito, formularios y filtros.

### Capa de negocio
- `src/lib/cart-store.ts`: estado del carrito con Zustand.
- `src/lib/utils.ts`: totales, IVA, anticipo, formato de moneda/fechas.
- `src/lib/validation.ts`: contratos Zod.
- `src/lib/auth.ts`: login/registro, JWT, roles.
- `src/app/api/checkout/route.ts`: valida carrito, recalcula precios, crea pedido y sesión Stripe.
- `src/lib/odoo/repository.ts`: reglas de creación/consulta de pedidos, leads y datos ERP.

### Capa de datos
- Odoo Online como fuente de verdad en producción.
- `src/lib/odoo/client.ts`: transporte JSON-2 / JSON-RPC, autenticación, errores, salud.
- `src/lib/demo-store.ts`: datos en memoria para revisión local sin Odoo.
- `src/data/catalog.ts`: contenido editorial y precios demo; se fusiona con Odoo por SKU.

## Modelo de datos

```text
Cliente (res.partner)
  └── Pedido (sale.order)
        ├── Líneas (sale.order.line)
        ├── Factura (account.move)
        └── Pago (account.payment)

Lead (crm.lead) ──► Etapa (crm.stage)

Producto (product.product) ──► Stock (stock.quant)
Empleado (hr.employee)
Impuesto (account.tax 16 %)
```

### Mapeo sitio → Odoo

| Sitio | Odoo |
|---|---|
| `CatalogItem.sku` | `product.product.default_code` |
| `CatalogItem.price` | `product.product.list_price` |
| `CatalogItem.stock` | `product.product.free_qty` / `stock.quant` |
| Pedido | `sale.order` |
| Referencia | `client_order_ref` |
| Fecha del evento | `commitment_date` |
| Metadatos | `note` con bloque `[eventospro]` |
| Cliente | `res.partner` |
| Usuario portal | `res.users` + `base.group_portal` |
| Lead | `crm.lead` |
| Etapa | `crm.stage` |
| Factura | `account.move` |
| Pago | `account.payment` |
| Personal | `hr.employee` + producto de servicio |

## Flujo de compra

```text
1. Catálogo / cotizador
2. Carrito (localStorage)
3. Checkout
   ├── Zod valida datos
   ├── Precios se recalculan en servidor
   ├── Se crea sale.order en Odoo
   ├── Se confirma y compara total vs Odoo
   ├── Se crea factura (si es posible)
   └── Se crea Stripe Checkout Session
4. Stripe cobra (hosted)
5. Webhook verifica firma
6. Se actualiza pedido en Odoo + pago/factura
7. Pantalla de éxito solo informa; no confirma por sí sola
```

## CRM, SCM y ERP

### CRM
- Formulario de contacto y cotizador crean `crm.lead`.
- Pipeline en `/admin/crm` con etapas.
- Portal del cliente con historial y seguimiento.
- Fuente del lead, presupuesto, invitados y notas.

### SCM
- Inventario desde `stock.quant` / `product.product`.
- Alertas de reorden.
- Disponibilidad informativa por SKU.
- Logística: recursos, personal y checklist por evento.
- Personal contratable por hora y empleados de Odoo.

### ERP
- Ventas, clientes y facturas desde Odoo.
- Cambio de estado de pedidos.
- Pago registrado en Odoo cuando la configuración contable lo permite.
- Enlaces directos al formulario de Odoo.

## Decisiones de diseño

- **Odoo Online plan Custom** porque la API externa no está disponible en Standard/One App Free.
- **JSON-2** por ser la API recomendada en Odoo 19; fallback JSON-RPC para versiones previas.
- **Sin base de datos adicional**: Odoo es la fuente de verdad. El modo demo usa memoria.
- **Contenido editorial local**: composición de paquetes, bios, galería y textos viven en el repo porque Odoo Online no permite módulos personalizados sin plan/Studio.
- **Stripe Checkout hospedado**: reduce alcance PCI y acelera conversión.
- **Modo demo automático**: permite revisar todo sin cuentas externas; se desactiva al configurar Odoo.
- **Server-side price validation**: el navegador nunca define el monto a cobrar.
- **Idempotencia**: `client_order_ref` y `stripeSessionId` en nota de Odoo; eventos de Stripe se deduplican por sesión.

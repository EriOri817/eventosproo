# EventosPro

Plataforma de contratación de eventos con catálogo de paquetes, productos, servicios y personal, carrito, checkout con Stripe, portal de clientes y panel administrativo conectado a **Odoo ERP** (CRM, inventario, ventas y facturación).

Proyecto académico para **Negocios Electrónicos II** (TecNM), desplegable en Vercel desde GitHub.

---

## Qué incluye

### Sitio público
- Inicio, paquetes, productos, servicios, personal, galería, nosotros, FAQ, contacto y legales.
- Catálogo con búsqueda, filtros por categoría/evento y ordenamiento.
- Detalle de cada artículo con galería, inclusiones, precio y personalización.
- Cotizador con fecha, invitados, paquete y extras.
- Carrito persistente en `localStorage`.
- Checkout con datos del evento, RFC/facturación, anticipo del 50 % o pago total.
- Stripe Checkout hospedado + webhook firmado.
- Registro/login de clientes contra Odoo (o modo demo).
- Portal con pedidos, cotizaciones, facturas y perfil.

### Panel administrativo
- Dashboard de ventas, pedidos, leads, stock y eventos próximos.
- Pedidos con detalle y cambio de estado.
- CRM con pipeline por etapas.
- Inventario y alertas de stock.
- Logística por evento (recursos, personal y checklist).
- Personal contratable + empleados de Odoo.
- Clientes, catálogo y facturas.
- Integraciones: salud de Odoo, Stripe, variables, endpoints y notas de seguridad.
- Configuración de marca, IVA, anticipo y cobertura.

### Integraciones
- **Odoo 19 JSON-2** (`/json/2`) con fallback JSON-RPC para versiones anteriores.
- Modelos estándar: `product.product`, `sale.order`, `res.partner`, `res.users`, `crm.lead`, `crm.stage`, `stock.quant`, `account.move`, `account.payment`, `hr.employee`, `account.tax`.
- APIs propias `/api/v1/*` protegidas con API key.
- Webhook de Stripe y webhook HMAC de Odoo.
- Modo demo automático si no hay Odoo: toda la tienda y el admin funcionan sin configuración.

---

## Stack

- Next.js 16 (App Router, Turbopack)
- React 19
- TypeScript
- Tailwind CSS 4
- Zustand (carrito)
- Zod (validación)
- `jose` (sesión JWT HttpOnly)
- Stripe Node SDK
- Odoo Online / Odoo 20
- Vercel (deploy)

### Dirección de diseño

- Tipografía editorial: **Instrument Serif** para titulares e **Instrument Sans** para texto.
- Paleta cálida de papel, tinta y terracota; el color festivo viene de la fotografía y de un solo acento.
- Portada organizada como pantallas: hero, paquetes, eventos recientes, cómo reservar, personal y preguntas.
- Sin testimonios, calificaciones ni métricas inventadas. Los datos que se muestran salen del catálogo y de la operación.
- Movimiento discreto: botones que responden, imágenes que acercan 3 % y tarjetas que se elevan 2 px.
- Sin degradados de texto, “eyebrows” en mayúsculas, tarjetas flotantes múltiples ni carruseles automáticos.

---

## Inicio rápido (modo demo)

```powershell
npm.cmd install
Copy-Item .env.example .env.local
npm.cmd run dev
```

Abre `http://localhost:3000`.

> En Windows, si `npm` falla por la política de ejecución de PowerShell, usa `npm.cmd` como se muestra arriba.

### Cuentas demo

| Rol | Correo | Contraseña |
|---|---|---|
| Cliente | `cliente@eventospro.mx` | `Demo1234!` |
| Administrador | `admin@eventospro.mx` | `Admin1234!` |

El modo demo se activa automáticamente cuando no hay `ODOO_URL`, `ODOO_DB` y `ODOO_API_KEY`. También puedes forzarlo con `DEMO_MODE=true`.

> Los pedidos demo viven en memoria del servidor. Al reiniciar se pierden. En producción los datos transaccionales viven en Odoo.

Con Odoo configurado, las cuentas demo se permiten **solo en desarrollo** (`NODE_ENV !== production`) para facilitar la revisión. En producción debes usar usuarios reales de Odoo. El administrador se reconoce por `ADMIN_EMAILS` y grupos de Odoo.

---

## Variables de entorno

Copia `.env.example` a `.env.local` y completa lo necesario. **Nunca subas `.env.local` al repositorio.**

| Variable | Uso |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | URL pública del sitio (`http://localhost:3000` o dominio de Vercel) |
| `NEXT_PUBLIC_WHATSAPP` | Número de WhatsApp sin signos |
| `AUTH_SECRET` | Secreto para firmar sesiones JWT |
| `ODOO_URL` | URL HTTPS de Odoo, sin diagonal final |
| `ODOO_DB` | Nombre de la base (en Odoo Online suele ser el subdominio) |
| `ODOO_API_KEY` | API key del usuario de integración |
| `ODOO_API_MODE` | `json2` (Odoo 19) o `jsonrpc` (17/18) |
| `ODOO_API_USER` | Solo para JSON-RPC |
| `ODOO_IVA_TAX_ID` | Opcional: ID del impuesto IVA 16 % en Odoo |
| `STRIPE_SECRET_KEY` | Clave restringida `rk_` de Stripe |
| `STRIPE_WEBHOOK_SECRET` | Secreto del endpoint de webhook |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Clave publicable (opcional para Checkout hospedado) |
| `TAX_RATE` | IVA, por defecto `0.16` |
| `DEPOSIT_PERCENT` | Anticipo, por defecto `50` |
| `ADMIN_EMAILS` | Correos con acceso al panel, separados por coma |
| `INTEGRATION_API_KEY` | Bearer token para `/api/v1/*` |
| `INTEGRATION_ALLOWED_ORIGINS` | Orígenes CORS permitidos |
| `ODOO_WEBHOOK_SECRET` | HMAC para webhooks enviados por Odoo |
| `UPSTASH_REDIS_REST_*` | Opcional, rate limiting distribuido |
| `RESEND_API_KEY` | Opcional, correo transaccional |
| `DEMO_MODE` | `auto`, `true` o `false` |

Genera secretos:

```powershell
node -e "const c=require('crypto'); console.log(c.randomBytes(48).toString('hex'))"
```

---

## Stripe

1. Crea una cuenta o sandbox de Stripe.
2. Copia `STRIPE_SECRET_KEY` (idealmente una restricted key `rk_`).
3. Configura el webhook en **Developers → Webhooks**:
   - URL: `https://TU-DOMINIO/api/webhooks/stripe`
   - Eventos: `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`.
4. Copia el signing secret a `STRIPE_WEBHOOK_SECRET`.
5. Para probar local:

```powershell
stripe.cmd login
stripe.cmd listen --forward-to localhost:3000/api/webhooks/stripe
```

El comando imprime un `whsec_...`; colócalo en `.env.local` y reinicia el servidor.

El flujo usa **Checkout Sessions hospedado**, sin `payment_method_types`, con pago único en MXN y verificación de firma con cuerpo crudo. La confirmación del pedido **solo** ocurre en el webhook, no en la pantalla de éxito.

---

## Odoo

### Requisitos
- **Odoo Online plan Custom** (la API externa no está disponible en Standard ni One App Free) o Odoo autoalojado.
- Apps: Ventas, CRM, Inventario, Facturación, Empleados.
- Moneda MXN e impuesto **IVA 16 % de venta**.
- Usuario dedicado de integración con permisos mínimos.
- API key con vigencia máxima de 3 meses.

### Diagnóstico

```powershell
npm.cmd run odoo:check
```

El script lee `.env.local`, muestra la versión de Odoo, autentica, cuenta productos vendibles, busca IVA 16 % y el grupo Portal. Nunca imprime la API key completa.

### Sembrar el catálogo

```powershell
npm.cmd run odoo:seed
```

Crea/actualiza las categorías, los 38 productos, paquetes, servicios y perfiles de personal con sus SKU, precios, IVA y descripciones. Es idempotente: puedes correrlo varias veces.

### SKUs

El catálogo del sitio usa SKUs como `PKG-BODA`, `PRD-SILLAS`, `SRV-DJ`, `STF-MESERO`. El seed los crea en Odoo en el campo `default_code` para que los pedidos se mapeen correctamente. La lista completa está en `src/data/catalog.ts`.

### Odoo 20

La integración fue probada con Odoo 20. Incluye compatibilidad con:

- `create(vals_list)` de Odoo 20 (fallback automático desde `vals`).
- `sale.order.line.tax_ids` (fallback desde `tax_id`).
- `account.payment.payment_reference` y `date`.
- `res.users.group_ids` (fallback desde `groups_id`).
- Portal user sin `notification_type` (Odoo 20 solo lo permite para usuarios internos).

El módulo **Inventario** no está instalado en la instancia actual; el catálogo y las ventas funcionan, pero el stock se mostrará vacío hasta instalarlo en Odoo.

### Odoo local opcional

```powershell
docker compose -f docker-compose.odoo.yml up -d
```

- Odoo: `http://localhost:8069`
- PostgreSQL interno
- Puertos `8069` (web/API) y `8072` (longpolling)

Para producción, publica Odoo detrás de HTTPS. Vercel solo expone el sitio/APIs por 443; no abre puertos entrantes.

Más detalle: [docs/ODOO.md](docs/ODOO.md).

---

## Rutas principales

### Público
- `/` inicio
- `/paquetes`, `/productos`, `/servicios`, `/personal`
- `/catalogo/[slug]`
- `/cotizador`
- `/carrito`, `/checkout`
- `/checkout/exito`, `/checkout/cancelado`
- `/login`, `/registro`
- `/cuenta`, `/cuenta/pedidos`, `/cuenta/cotizaciones`, `/cuenta/facturas`, `/cuenta/perfil`

### Admin
- `/admin`
- `/admin/pedidos`
- `/admin/crm`
- `/admin/inventario`
- `/admin/logistica`
- `/admin/personal`
- `/admin/clientes`
- `/admin/catalogo`
- `/admin/facturas`
- `/admin/integraciones`
- `/admin/configuracion`

### API
- `GET /api/health`
- `GET /api/odoo/health`
- `POST /api/checkout`
- `POST /api/auth/login`, `/api/auth/register`, `/api/auth/logout`
- `POST /api/leads`
- `POST /api/webhooks/stripe`
- `POST /api/integrations/odoo/webhook`
- `GET /api/v1/catalog`
- `GET /api/v1/availability?sku=...`
- `POST /api/v1/leads`
- `GET /api/v1/orders/:ref`

Las rutas `/api/v1` requieren:

```http
Authorization: Bearer INTEGRATION_API_KEY
```

Documentación: [docs/API.md](docs/API.md) y [docs/openapi.yaml](docs/openapi.yaml).

---

## Arquitectura

```text
Navegador
   │
   ▼
Next.js en Vercel
├── Presentación: app/, components/
├── Negocio: carrito, precios, IVA, pedidos, leads
├── Datos: lib/odoo/repository.ts, lib/demo-store.ts
├── API: app/api/*
└── Sesión JWT HttpOnly
   │
   ├──► Odoo ERP (JSON-2 / JSON-RPC)
   └──► Stripe Checkout + webhook

```

- **CRM:** leads en `crm.lead`, pipeline con `crm.stage`.
- **SCM:** stock en `stock.quant`, disponibilidad, personal y logística por evento.
- **ERP:** ventas, clientes, facturas y pagos.
- **Seguridad:** validación Zod, sesión firmada, rate limiting, CSP, HMAC, roles.

Más detalle: [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md).

---

## Scripts

```powershell
npm.cmd run dev        # desarrollo
npm.cmd run build      # build de producción
npm.cmd run start      # servir build
npm.cmd run lint       # ESLint
npm.cmd run typecheck  # TypeScript
npm.cmd run test       # Vitest
npm.cmd run odoo:check # diagnóstico Odoo
npm.cmd run odoo:seed  # crear/actualizar catálogo en Odoo
```

---

## Deploy en Vercel

1. Sube el repositorio a GitHub (el agente no hace commits).
2. Importa el repo en Vercel.
3. Framework: Next.js; build: `npm run build`.
4. Agrega las variables de entorno en **Production**, **Preview** y **Development**.
5. Configura el webhook de Stripe con la URL de producción.
6. Verifica `/api/health` y `/admin/integraciones`.

No se necesita `vercel.json`. Las variables sensibles deben marcarse como **Sensitive** en Vercel.

Más detalle: [docs/DEPLOY.md](docs/DEPLOY.md).

---

## Seguridad

- Secretos solo en servidor y `.env.local` ignorado.
- Sesión JWT `HttpOnly`, `Secure` en producción, `SameSite=Lax`.
- Contraseñas de clientes gestionadas por Odoo; no se almacenan en el sitio.
- Webhooks con firma Stripe y HMAC de Odoo.
- Rate limiting en login, registro, checkout, leads y APIs.
- CORS restringido en `/api/v1`.
- CSP con nonce, HSTS, `X-Frame-Options`, `Referrer-Policy`.
- Validación Zod y sanitización de texto.
- Roles de administrador con allowlist + grupos de Odoo.

Checklist y modelo de amenazas: [docs/SEGURIDAD.md](docs/SEGURIDAD.md).

---

## Pruebas

```powershell
npm.cmd run test
npm.cmd run typecheck
npm.cmd run build
```

Pruebas incluidas: cálculo de líneas, IVA, anticipo, validaciones Zod, RFC, utilidades de formato y enmascarado de secretos.

Resultados de la verificación local: [docs/PRUEBAS.md](docs/PRUEBAS.md).

---

## Notas académicas

- **Unidad 1 (CRM):** formulario/cotizador → `crm.lead`, pipeline y portal del cliente.
- **Unidad 2 (SCM):** inventario, disponibilidad, personal y logística.
- **Unidad 3 (ERP):** Odoo como fuente de verdad de ventas, clientes, facturas y pagos.
- **Unidad 4:** catálogo, carrito, pagos, impuestos, registro/autenticación.
- **Unidad 5:** capas presentación/datos/negocio y mecanismos de seguridad.

---

## Créditos

- Fotografías de eventos: [Unsplash](https://unsplash.com) (uso bajo licencia Unsplash).
- Tipografías: Bricolage Grotesque y Plus Jakarta Sans (Google Fonts).
- Stripe Checkout y Odoo ERP.

---

## Estado del repositorio

El proyecto se entrega **sin commits** para revisión local, tal como se solicitó. El PDF del temario se conserva intacto. Revisa `git status`, `.env.local` y los archivos antes de hacer tu primer commit.

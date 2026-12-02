# Integración con Odoo

## Requisitos

- **Odoo Online plan Custom** o Odoo autoalojado.
  - La API externa de Odoo Online **no está disponible** en One App Free ni Standard.
- Aplicaciones instaladas: Ventas, CRM, Inventario, Facturación, Empleados.
- Moneda MXN.
- Impuesto **IVA 16 %** de venta.
- Usuario de integración dedicado.
- API key con vigencia máxima de 3 meses.

## Configuración paso a paso

### 1. Usuario de integración

Crea un usuario dedicado (ej. `integraciones@tuempresa.mx`) con permisos mínimos:

- Ventas: usuario/gerente (crear y confirmar pedidos).
- CRM: usuario (crear leads y mover etapas).
- Inventario: usuario (leer stock).
- Facturación: facturación (crear facturas y pagos).
- Empleados: oficial (leer empleados).

No uses tu usuario personal de administrador para producción.

### 2. API key

En Odoo: **Preferencias → Seguridad de la cuenta → Nueva API key**.

Copia la clave una sola vez. En Odoo Online las claves no pueden durar más de 3 meses; programa rotación.

### 3. Variables

```env
ODOO_URL=https://miempresa.odoo.com
ODOO_DB=miempresa
ODOO_API_KEY=...
ODOO_API_MODE=json2
ODOO_TIMEOUT_MS=12000
```

Para Odoo 17/18:

```env
ODOO_API_MODE=jsonrpc
ODOO_API_USER=integraciones@tuempresa.mx
```

### 4. Diagnóstico

```powershell
npm.cmd run odoo:check
```

Verifica:

- `/web/version`
- autenticación JSON-2 o JSON-RPC
- productos vendibles
- IVA 16 %
- grupo Portal

### 5. Sembrar catálogo (recomendado)

```powershell
npm.cmd run odoo:seed
```

El script crea:

- Categoría raíz `EventosPro` y subcategorías Paquetes, Productos, Servicios y Personal.
- 38 productos/servicios con `default_code`, precio, IVA 16 % y descripción.
- Stock inicial si el módulo Inventario está instalado.

Si el módulo **Inventario** no está instalado, el seed omite el stock y lo advierte. El catálogo y las ventas siguen funcionando.

### 6. SKUs manuales

También puedes crear los productos en Odoo con `default_code` igual al SKU del sitio:

- Paquetes: `PKG-ESENCIAL`, `PKG-FIESTA`, `PKG-BODA`, `PKG-XV`, `PKG-CORPORATIVO`.
- Productos: `PRD-SILLAS`, `PRD-MESAS`, `PRD-CARPA`, etc.
- Servicios: `SRV-BANQUETE`, `SRV-FOTO`, `SRV-DJ`, etc.
- Personal: `STF-COORDINADOR`, `STF-MESERO`, `STF-BARTENDER`, etc.

La lista completa está en `src/data/catalog.ts`. Si falta un SKU, el checkout devuelve un error claro con los SKUs faltantes.

### 7. Impuesto y cuentas

- Crea el impuesto **IVA 16 %** de venta. El sitio lo busca automáticamente o usa `ODOO_IVA_TAX_ID`.
- Configura una cuenta bancaria/diario para registrar pagos.
- El sitio crea facturas en borrador y las publica; si la configuración contable no lo permite, el pedido sigue y se registra la nota.

### 8. Portal de clientes

El registro crea:

1. `res.partner` con nombre, correo, teléfono y RFC.
2. `res.users` con login = correo y grupo `base.group_portal`.

Si Odoo Online restringe la contraseña local del portal, revisa la configuración de autenticación de la instancia. El sitio muestra un error explicativo y no pierde el usuario creado.

## Transporte

### JSON-2 (Odoo 19)

```http
POST /json/2/<modelo>/<método>
Authorization: bearer <API_KEY>
X-Odoo-Database: <DB>
Content-Type: application/json
```

Ejemplo:

```json
{
  "domain": [["sale_ok", "=", true]],
  "fields": ["id", "name", "list_price"],
  "limit": 50
}
```

### JSON-RPC (fallback)

- Autenticación: `POST /web/session/authenticate`.
- Llamadas: `POST /web/dataset/call_kw`.
- Requiere `ODOO_API_USER`.

## Modelos usados

| Modelo | Uso |
|---|---|
| `product.product` | Catálogo, precios, stock, SKU |
| `sale.order` | Pedidos, fecha del evento, referencia |
| `sale.order.line` | Partidas |
| `res.partner` | Clientes |
| `res.users` | Usuarios portal |
| `ir.model.data` | Localizar `base.group_portal` |
| `crm.lead` | Leads |
| `crm.stage` | Etapas del pipeline |
| `stock.quant` | Inventario |
| `account.move` | Facturas |
| `account.payment` | Pagos |
| `account.tax` | IVA 16 % |
| `hr.employee` | Empleados |

## Webhooks desde Odoo (opcional)

EventosPro expone:

```text
POST https://TU-DOMINIO/api/integrations/odoo/webhook
Header: x-eventospro-signature: sha256=<HMAC>
Body: { "type": "order.updated", "ref": "EP-...", "data": {} }
```

El HMAC se calcula con `ODOO_WEBHOOK_SECRET` sobre el cuerpo crudo. El endpoint verifica y responde; se puede usar desde una acción automatizada de Odoo o un módulo de integración.

## Puertos y red

- Local: `http://localhost:8069` (web/API), `8072` (longpolling).
- Producción: Odoo Online ya está publicado por HTTPS (443).
- Vercel no abre puertos entrantes; llama a Odoo por HTTPS saliente.
- Odoo autoalojado: usa un proxy inverso HTTPS; no expongas 8069/8072 directamente a Internet.

## Compatibilidad con Odoo 20

La instancia de prueba es **Odoo 20.0+e**. Se implementaron fallbacks para los cambios de API:

| Cambio Odoo 20 | Adaptación |
|---|---|
| `create(vals)` → `create(vals_list)` | El cliente reintenta con `vals_list` y extrae el primer ID |
| `sale.order.line.tax_id` → `tax_ids` | Reintento automático al crear el pedido |
| `account.payment.ref` → `payment_reference` | Se usa `payment_reference` |
| `payment_date` → `date` | Se usa `date` |
| `res.users.groups_id` → `group_ids` | `isOdooAdmin` intenta `group_ids` y luego `groups_id` |
| Portal user con `notification_type` | Se omite; Odoo 20 solo permite inbox a usuarios internos |
| `res.partner.company_type` | Se usa solo `is_company` |

## Inventario

El módulo **Inventario** no está instalado en la instancia actual. Por eso:

- `npm run odoo:seed` no aplica stock.
- `/admin/inventario` aparece vacío.
- Las ventas, facturas, CRM y portal sí funcionan.

Para habilitarlo: Apps → Inventario → Instalar. Después vuelve a ejecutar `npm run odoo:seed` para aplicar stock inicial.

## Errores comunes

| Error | Causa / solución |
|---|---|
| `Invalid apikey` | API key incorrecta, expirada o de otro usuario |
| `Access Denied` | Permisos insuficientes del usuario de integración |
| `no coincide con el total` | IVA o precios distintos entre sitio y Odoo |
| `Faltan productos en Odoo` | SKU no creado o mal escrito |
| `No se encontró IVA 16%` | Crea el impuesto o define `ODOO_IVA_TAX_ID` |
| `Invalid field groups_id` | Odoo 19 puede usar `group_ids`; el sitio intenta fallback |
| API no disponible | Plan Standard/One App; requiere Custom o autoalojado |

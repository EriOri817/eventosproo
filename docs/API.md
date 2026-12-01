# API de EventosPro

Base URL local: `http://localhost:3000`
Base URL producción: `https://TU-DOMINIO`

## Autenticación

Las rutas `/api/v1/*` requieren:

```http
Authorization: Bearer INTEGRATION_API_KEY
```

El webhook de Stripe no usa esta clave: valida la firma `Stripe-Signature` con `STRIPE_WEBHOOK_SECRET`.

El webhook de Odoo valida `x-eventospro-signature` con HMAC SHA-256 usando `ODOO_WEBHOOK_SECRET`.

## Endpoints

| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| GET | `/api/health` | Pública | Estado general del servicio |
| GET | `/api/odoo/health` | Admin o Bearer | Latencia/estado de Odoo |
| GET | `/api/v1/catalog` | Bearer | Catálogo completo |
| GET | `/api/v1/catalog?kind=package` | Bearer | Filtrar por tipo |
| GET | `/api/v1/catalog?eventType=boda` | Bearer | Filtrar por evento |
| GET | `/api/v1/availability?sku=PRD-SILLAS&date=2026-12-01` | Bearer | Disponibilidad informativa |
| POST | `/api/v1/leads` | Bearer | Crear lead en CRM |
| GET | `/api/v1/orders/:ref` | Bearer | Consultar pedido |
| POST | `/api/leads` | Pública + rate limit | Formulario web |
| POST | `/api/checkout` | Pública + rate limit | Crear pedido y sesión Stripe |
| POST | `/api/auth/login` | Pública + rate limit | Iniciar sesión |
| POST | `/api/auth/register` | Pública + rate limit | Crear cuenta |
| POST | `/api/auth/logout` | Pública | Cerrar sesión |
| POST | `/api/account/profile` | Sesión | Actualizar perfil |
| POST | `/api/webhooks/stripe` | Firma Stripe | Confirmar pago |
| POST | `/api/integrations/odoo/webhook` | HMAC Odoo | Eventos desde Odoo |

## Ejemplos

### Catálogo

```bash
curl -H "Authorization: Bearer $INTEGRATION_API_KEY" \
  "http://localhost:3000/api/v1/catalog?kind=package"
```

Respuesta:

```json
{
  "data": [
    {
      "sku": "PKG-BODA",
      "name": "Boda de Ensueño",
      "kind": "package",
      "price": 129900,
      "unit": "evento",
      "stock": 15
    }
  ],
  "meta": { "count": 1, "currency": "MXN" }
}
```

### Disponibilidad

```bash
curl -H "Authorization: Bearer $INTEGRATION_API_KEY" \
  "http://localhost:3000/api/v1/availability?sku=PRD-SILLAS&date=2026-12-01"
```

### Crear lead

```bash
curl -X POST "http://localhost:3000/api/v1/leads" \
  -H "Authorization: Bearer $INTEGRATION_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Ana Pérez",
    "email": "ana@example.com",
    "phone": "5512345678",
    "eventType": "boda",
    "eventDate": "2026-12-01",
    "guests": 120,
    "budget": 100000,
    "message": "Boda en jardín",
    "source": "API"
  }'
```

### Webhook de Odoo

```bash
BODY='{"type":"order.updated","ref":"EP-20261201-ABC12"}'
SIG=$(printf '%s' "$BODY" | openssl dgst -sha256 -hmac "$ODOO_WEBHOOK_SECRET" | awk '{print $2}')
curl -X POST "http://localhost:3000/api/integrations/odoo/webhook" \
  -H "Content-Type: application/json" \
  -H "x-eventospro-signature: sha256=$SIG" \
  -d "$BODY"
```

## Errores

Formato:

```json
{ "error": "Mensaje legible" }
```

Códigos usados:

- `400` JSON/firma inválida.
- `401` sesión/API key inválida.
- `403` origen no permitido.
- `404` recurso no encontrado.
- `422` validación Zod.
- `429` rate limit.
- `500` error inesperado.
- `502` error de Stripe.
- `503` Odoo no disponible.

## CORS

Solo los orígenes de `INTEGRATION_ALLOWED_ORIGINS` reciben cabeceras CORS en `/api/v1/*`. Las peticiones preflight `OPTIONS` están soportadas.

## Rate limiting

- Login: 8 intentos/minuto por IP + correo.
- Registro: 5 intentos/10 minutos por IP.
- Checkout: 15 intentos/minuto por IP.
- Leads: 12/minuto por IP.
- API v1: 30–60/minuto por IP.

En producción se recomienda Upstash Redis para rate limiting distribuido entre instancias de Vercel. El fallback actual es memoria por instancia.

## OpenAPI

El contrato está en [`openapi.yaml`](./openapi.yaml).

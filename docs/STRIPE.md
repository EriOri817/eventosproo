# Integración con Stripe

## Decisión de arquitectura

Se usó **Stripe Checkout hospedado** para pagos únicos en MXN, que es la recomendación de Stripe para una tienda web que vende servicios y quiere minimizar el alcance PCI.

- Modo: `payment` (pago único).
- Moneda: `mxn`.
- Métodos de pago: **dinámicos**; no se envía `payment_method_types`.
- Redirección a Stripe; no se capturan datos de tarjeta en el sitio.
- Anticipo del 50 % o pago total.
- Confirmación por **webhook**, no por la página de éxito.
- Firma verificada con `stripe.webhooks.constructEventAsync`.
- Idempotencia basada en `stripeSessionId` y metadata del pedido.

## Sandbox de desarrollo

Durante la puesta en marcha se creó un **sandbox temporal de Stripe** con `stripe sandboxes create`. Sus claves están únicamente en `.env.local` y no se versionan.

- Expira el **8 de diciembre de 2026**.
- Reclámalo con `stripe sandboxes claim` o desde el enlace que entrega el CLI.
- Si expira, crea uno nuevo y reemplaza `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` y `STRIPE_WEBHOOK_SECRET`.
- El secreto que imprime `stripe listen` es para desarrollo local; en producción usa el signing secret del endpoint del Dashboard.

## Configuración

### Claves

```env
STRIPE_SECRET_KEY=rk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_CURRENCY=mxn
```

Usa una **restricted key** (`rk_`) con permisos mínimos:

- Checkout Sessions: write.
- Webhooks: read (si aplica).
- No des permisos de transferencias, payouts ni Connect.

### Webhook

En **Stripe Dashboard → Developers → Webhooks → Add endpoint**:

- URL producción: `https://TU-DOMINIO/api/webhooks/stripe`
- URL local con CLI: `http://localhost:3000/api/webhooks/stripe`
- Eventos:
  - `checkout.session.completed`
  - `checkout.session.async_payment_succeeded`
  - `checkout.session.async_payment_failed`

Copia el signing secret a `STRIPE_WEBHOOK_SECRET`.

### Local

```powershell
stripe.cmd login
stripe.cmd listen --forward-to localhost:3000/api/webhooks/stripe
```

El CLI imprime un `whsec_...`. Colócalo en `.env.local` y reinicia `npm run dev`.

Tarjetas de prueba:

| Escenario | Número |
|---|---|
| Pago exitoso | `4242 4242 4242 4242` |
| Requiere autenticación | `4000 0025 0000 3155` |
| Rechazo | `4000 0000 0000 9995` |

Cualquier fecha futura y CVC de 3 dígitos.

## Flujo

```text
POST /api/checkout
  → valida con Zod
  → recalcula precios desde Odoo/demo
  → crea sale.order
  → confirma y verifica total
  → crea Stripe Checkout Session
  → redirige a session.url

Stripe cobra
  → POST /api/webhooks/stripe
  → verifica firma
  → si payment_status !== paid, espera
  → actualiza pedido en Odoo (paymentStatus, amountPaid, sessionId)
  → crea account.payment si hay diario bancario
  → responde 2xx

/checkout/exito
  → consulta Stripe y/o Odoo
  → muestra estado; no confirma por sí sola
```

## Seguridad

- El secreto nunca llega al navegador.
- El webhook usa el cuerpo crudo (`await request.text()`), no JSON parseado.
- Se rechazan firmas inválidas con 400.
- Se ignoran eventos sin `orderRef`.
- Se manejan pagos asíncronos; no se libera el pedido si `payment_status` es `unpaid`.
- No se confía en el monto enviado por el cliente: el servidor recalcula y crea la sesión con el total validado.
- El precio se envía a Stripe en centavos (`unit_amount`).
- La página de éxito no marca el pedido como pagado.

## Variables de Stripe en Vercel

Marca `STRIPE_SECRET_KEY` y `STRIPE_WEBHOOK_SECRET` como **Sensitive**. No las pongas en `NEXT_PUBLIC_*`.

## Diagnóstico

- `GET /api/health` muestra si Stripe está configurado.
- `/admin/integraciones` muestra el modo (Test/Live), el webhook y las claves enmascaradas.
- Stripe Dashboard → Workbench → Events permite ver entregas y reintentos.

## Producción

Antes de ir a live:

1. Completa el onboarding de Stripe y la verificación del negocio.
2. Activa MXN y los métodos de pago deseados desde Dashboard.
3. Crea el endpoint de producción con HTTPS.
4. Genera una restricted key live.
5. Reemplaza las variables en Vercel.
6. Haz una compra real de bajo monto y verifica el webhook.
7. Configura recibos y correos desde Stripe.
8. Revisa la configuración de impuestos: el IVA se calcula en el sitio/Odoo; no se usa Stripe Tax automático en esta versión.

# Pruebas y verificación

Fecha: 1 de diciembre de 2026.

## Comandos

| Comando | Resultado |
|---|---|
| `npm run typecheck` | ✅ Sin errores |
| `npm run lint` | ✅ Sin errores ni warnings |
| `npm run test` | ✅ 16 pruebas / 2 archivos |
| `npm run build` | ✅ 38 rutas generadas |
| `npm audit --omit=dev` | ✅ 0 vulnerabilidades de producción |

## Smoke test de rutas

Se validaron con sesión de administrador:

- `/`
- `/paquetes`
- `/productos`
- `/servicios`
- `/personal`
- `/catalogo/paquete-boda-de-ensueno`
- `/cotizador`
- `/carrito`
- `/checkout`
- `/login`
- `/registro`
- `/galeria`
- `/nosotros`
- `/faq`
- `/contacto`
- `/aviso-de-privacidad`
- `/terminos`
- `/cuenta`
- `/cuenta/pedidos`
- `/cuenta/cotizaciones`
- `/cuenta/facturas`
- `/cuenta/perfil`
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

Todas respondieron `200`.

## Autenticación

- Login demo de cliente: `200`, cookie de sesión creada, `/cuenta` responde `200`.
- Login demo de administrador: `200`, `/admin` responde `200`.
- `/admin` sin cookie: `307` hacia `/login?next=/admin`.
- `/api/odoo/health` sin sesión: `401`.

## Stripe

Entorno: sandbox temporal de Stripe, API `2026-11-18.endive`.

- Creación de Checkout Session: ✅ URL de `checkout.stripe.com` generada.
- Webhook con firma inválida: ✅ `400`.
- Webhook con firma HMAC válida (`checkout.session.completed`): ✅ `200`.
- Pedido actualizado a `deposit_paid`, `amountPaid` y `status: confirmed`: ✅.
- `stripe listen` real + `stripe trigger checkout.session.completed`: ✅ entrega `200`.

> El objetivo `amount_total` de la prueba se envió manualmente; en producción Stripe lo calcula a partir de la sesión.

## Carrito y precios

Pruebas unitarias:

- `lineTotal` para paquete: ✅.
- `lineTotal` para personal por horas: ✅.
- Subtotal del carrito: ✅.
- IVA 16 %: ✅.
- Anticipo 50 %: ✅.
- Validación de fecha futura, carrito vacío, RFC y contraseña: ✅.

## Odoo

- `npm run odoo:check` sin variables: falla de forma controlada con mensaje claro.
- La integración real requiere completar `ODOO_URL`, `ODOO_DB` y `ODOO_API_KEY`.
- Pendiente de prueba contra la instancia Custom del usuario.

## Pendientes recomendados

1. Reclamar el sandbox de Stripe antes del 8 de diciembre de 2026.
2. Configurar Odoo Online plan Custom y ejecutar `npm run odoo:check`.
3. Probar un pago completo con tarjeta de prueba `4242 4242 4242 4242`.
4. Configurar el webhook de producción en Stripe.
5. Revisar aviso de privacidad y términos con un especialista.
6. Configurar Upstash para rate limiting distribuido en Vercel.

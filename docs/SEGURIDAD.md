# Seguridad

## Modelo de amenazas

| Amenaza | Control |
|---|---|
| Robo de API keys | Variables server-only, `.env.local` ignorado, claves enmascaradas |
| Manipulación de precios | El servidor recalcula precios y totales; no confía en el cliente |
| Webhook falso | Firma Stripe `Stripe-Signature`; HMAC en Odoo |
| Replay de webhook | Timestamp + firma Stripe; idempotencia por `stripeSessionId` |
| Fuerza bruta | Rate limiting en login/registro/checkout/APIs |
| XSS | React escapa por defecto; CSP con nonce; HTML de Odoo se muestra como texto |
| CSRF | SameSite=Lax + verificación de origen en mutaciones |
| Acceso a admin | Sesión JWT + rol + allowlist `ADMIN_EMAILS` + grupos Odoo |
| Escalada de privilegios | El cliente no puede elegir `partnerId`; se toma de la sesión |
| Open redirect | `safeNextPath` solo permite rutas internas |
| Enumeración de clientes | Mensajes genéricos de login; rate limit |
| Exposición de datos | Admin noindex, sesión HttpOnly, errores genéricos |
| CORS abierto | Allowlist `INTEGRATION_ALLOWED_ORIGINS` |
| Dependencias vulnerables | `npm audit`, lockfile |

## Controles implementados

### Secretos
- `.env.local` y `.env.*` en `.gitignore`.
- `.env.example` con placeholders.
- `src/lib/env.ts` marca `server-only`.
- `/admin/integraciones` enmascara claves.
- No se registran claves en logs.

### Autenticación
- Login de clientes contra Odoo (`/web/session/authenticate`) o demo local.
- Sesión JWT HS256 firmada con `AUTH_SECRET` (`jose`).
- Cookie `HttpOnly`, `Secure` en producción, `SameSite=Lax`, 7 días (cliente) / 8 horas (admin).
- Contraseñas nunca se almacenan en el sitio.
- Registro crea usuario portal en Odoo.

### Autorización
- `/admin` valida `requireAdmin()` en layout y acciones.
- Rol admin: allowlist + grupos Odoo.
- Consultas de cliente filtradas por `partner_id` de la sesión.
- `proxy.ts` hace redirección optimista; la autorización real está en servidor.

### Pagos
- Stripe Checkout hospedado; el sitio no captura tarjetas.
- Firma de webhook con cuerpo crudo.
- No se confirma por la página de éxito.
- Se manejan eventos asíncronos.
- Montos calculados en servidor.
- No se usa `payment_method_types`; se habilitan métodos dinámicos.

### Odoo
- API key server-only.
- Permisos mínimos del usuario de integración.
- JSON-2 con `Authorization: bearer`.
- Dominios Odoo parametrizados; no SQL directo.
- Webhooks HMAC.
- Errores de Odoo mapeados sin exponer trazas al cliente.

### Entradas y salidas
- Zod en formularios y APIs.
- Límites de longitud.
- Validación de fecha futura, RFC, email y teléfono.
- `stripHtml` para texto de Odoo cuando aplica.
- Rate limit por IP/correo.
- CORS restringido.
- CSP con nonce, HSTS, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`.

## Checklist antes de producción

- [ ] `AUTH_SECRET` fuerte y distinto por entorno.
- [ ] Stripe en live con restricted key.
- [ ] Webhook de producción verificado.
- [ ] Odoo Custom y usuario de integración con permisos mínimos.
- [ ] API key de Odoo rotada (máx. 3 meses).
- [ ] `ADMIN_EMAILS` con correos reales.
- [ ] `INTEGRATION_ALLOWED_ORIGINS` sin comodines.
- [ ] Upstash configurado para rate limiting distribuido.
- [ ] Revisar `npm audit` y actualizar dependencias.
- [ ] Aviso de privacidad y términos revisados por legal.
- [ ] Backups de Odoo configurados.
- [ ] Monitoreo de errores (Sentry/Vercel logs).
- [ ] Correos transaccionales configurados.
- [ ] Prueba de pago real de bajo monto.
- [ ] Prueba de webhook inválido (debe dar 400).
- [ ] Revisar que `.env.local` no esté en Git.

## Limitaciones conocidas

- Rate limiting en memoria por instancia; en Vercel se recomienda Upstash.
- El modo demo guarda pedidos en memoria; no usar en producción.
- La conciliación contable automática depende de la configuración de Odoo.
- La disponibilidad es informativa; la reserva final la confirma un asesor.
- No se implementó 2FA para clientes; Odoo puede gestionarlo.

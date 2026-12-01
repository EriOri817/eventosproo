# Deploy en Vercel

## 1. Repositorio

El proyecto se entrega sin commits. Cuando estés listo:

```powershell
git add .
git commit -m "feat: EventosPro con Odoo y Stripe"
git push origin main
```

> Antes de hacer commit, confirma que `.env.local` no aparece en `git status`. `.gitignore` excluye `.env*` excepto los ejemplos.

## 2. Importar en Vercel

1. Entra a Vercel → Add New → Project.
2. Importa el repositorio de GitHub.
3. Framework preset: **Next.js** (se detecta solo).
4. Build command: `npm run build`.
5. Output: `.next` (por defecto).
6. Node.js: 20.9+ (recomendado 22/24).

## 3. Variables de entorno

Agrega en **Production**, **Preview** y **Development**:

```env
NEXT_PUBLIC_SITE_URL=https://tu-dominio.vercel.app
NEXT_PUBLIC_WHATSAPP=525512345678
AUTH_SECRET=...
ODOO_URL=https://miempresa.odoo.com
ODOO_DB=miempresa
ODOO_API_KEY=...
ODOO_API_MODE=json2
ODOO_IVA_TAX_ID=
STRIPE_SECRET_KEY=rk_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_...
TAX_RATE=0.16
DEPOSIT_PERCENT=50
ADMIN_EMAILS=tu-correo@dominio.com
INTEGRATION_API_KEY=...
INTEGRATION_ALLOWED_ORIGINS=https://tu-dominio.vercel.app
ODOO_WEBHOOK_SECRET=...
DEMO_MODE=auto
```

Marca como **Sensitive**: `AUTH_SECRET`, `ODOO_API_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `INTEGRATION_API_KEY`, `ODOO_WEBHOOK_SECRET`.

## 4. Stripe

- Crea el endpoint `https://tu-dominio.vercel.app/api/webhooks/stripe`.
- Eventos: `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`.
- Copia el signing secret a Vercel.
- Redeploy después de cambiar variables.

## 5. Odoo

- Verifica que el plan sea **Custom**.
- La URL debe ser HTTPS y accesible desde Internet.
- Si usas Odoo autoalojado, publica detrás de un proxy inverso; no expongas 8069/8072.
- Ejecuta `npm run odoo:check` localmente con las mismas credenciales.
- En `/admin/integraciones` prueba la conexión.

## 6. Dominio

- Agrega el dominio en Vercel → Settings → Domains.
- Actualiza `NEXT_PUBLIC_SITE_URL` y `INTEGRATION_ALLOWED_ORIGINS`.
- Actualiza la URL del webhook en Stripe.
- Redeploy.

## 7. Smoke test

1. `GET /api/health` → `ok: true`.
2. `/` carga catálogo y estilos.
3. Agregar un paquete al carrito.
4. Checkout con tarjeta de prueba `4242 4242 4242 4242`.
5. Verificar webhook en Stripe Workbench.
6. Ver pedido en `/cuenta` y en `/admin/pedidos`.
7. Verificar pedido en Odoo (`sale.order`).
8. Login admin y revisar `/admin/integraciones`.
9. Probar un webhook con firma inválida → 400.
10. Revisar `npm run build` local.

## 8. Notas

- Vercel no abre puertos entrantes; todo es HTTPS 443.
- El modo demo se activa si faltan variables de Odoo.
- El rate limiting en memoria no se comparte entre instancias; configura Upstash para producción.
- Los pedidos demo no persisten entre invocaciones serverless. Usa Odoo para producción.

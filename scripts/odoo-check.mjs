#!/usr/bin/env node
/**
 * Diagnóstico de conexión con Odoo Online / autoalojado.
 * Uso: npm run odoo:check
 * Lee .env.local si existe, sin imprimir secretos.
 */
import fs from "node:fs";
import path from "node:path";

function loadEnv(file) {
  if (!fs.existsSync(file)) return;
  const content = fs.readFileSync(file, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (!match) continue;
    const [, key, raw] = match;
    if (process.env[key]) continue;
    process.env[key] = raw.replace(/^["']|["']$/g, "");
  }
}

loadEnv(path.join(process.cwd(), ".env.local"));

const url = process.env.ODOO_URL?.replace(/\/$/, "");
const db = process.env.ODOO_DB;
const apiKey = process.env.ODOO_API_KEY;
const mode = process.env.ODOO_API_MODE === "jsonrpc" ? "jsonrpc" : "json2";
const apiUser = process.env.ODOO_API_USER;

const mask = (value) =>
  value ? `${value.slice(0, 4)}…${value.slice(-4)}` : "(vacío)";

function fail(message) {
  console.error(`\n✖ ${message}\n`);
  process.exitCode = 1;
}

async function json2(model, method, body = {}) {
  const response = await fetch(`${url}/json/2/${model}/${method}`, {
    method: "POST",
    headers: {
      Authorization: `bearer ${apiKey}`,
      "Content-Type": "application/json",
      "X-Odoo-Database": db,
      "User-Agent": "EventosPro-Doctor/1.0",
    },
    body: JSON.stringify(body),
  });
  const text = await response.text();
  if (!response.ok) {
    throw new Error(`Odoo ${response.status}: ${text.slice(0, 500)}`);
  }
  return text ? JSON.parse(text) : null;
}

async function main() {
  console.log("\nEventosPro · diagnóstico de Odoo\n");
  console.log(`URL: ${url || "(falta ODOO_URL)"}`);
  console.log(`DB: ${db || "(falta ODOO_DB)"}`);
  console.log(`API key: ${mask(apiKey)}`);
  console.log(`Modo: ${mode}\n`);

  if (!url || !db || !apiKey) {
    fail(
      "Faltan ODOO_URL, ODOO_DB u ODOO_API_KEY en .env.local. Revisa .env.example.",
    );
    return;
  }

  try {
    const versionResponse = await fetch(`${url}/web/version`);
    const version = await versionResponse.json();
    console.log(`✔ Versión de Odoo: ${version.version ?? "desconocida"}`);
  } catch (error) {
    fail(`No se pudo leer /web/version: ${error.message}`);
    return;
  }

  try {
    if (mode === "json2") {
      const companies = await json2("res.company", "search_read", {
        domain: [],
        fields: ["id", "name"],
        limit: 1,
      });
      console.log(
        `✔ JSON-2 autenticado. Compañía: ${companies?.[0]?.name ?? "sin nombre"}`,
      );
    } else {
      if (!apiUser) {
        fail("ODOO_API_USER es obligatorio con ODOO_API_MODE=jsonrpc.");
        return;
      }
      const auth = await fetch(`${url}/web/session/authenticate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          params: { db, login: apiUser, password: apiKey },
        }),
      });
      const payload = await auth.json();
      if (!payload.result?.uid) {
        fail(`JSON-RPC no autenticó: ${JSON.stringify(payload.error ?? payload)}`);
        return;
      }
      console.log(`✔ JSON-RPC autenticado. UID: ${payload.result.uid}`);
    }
  } catch (error) {
    fail(`No se pudo autenticar con la API: ${error.message}`);
    console.error(
      "  Revisa que el plan de Odoo Online sea Custom y que la API key tenga permisos.",
    );
    return;
  }

  try {
    const [products, taxes, portal] = await Promise.all([
      mode === "json2"
        ? json2("product.product", "search_count", {
            domain: [["sale_ok", "=", true]],
          })
        : null,
      mode === "json2"
        ? json2("account.tax", "search_read", {
            domain: [
              ["type_tax_use", "=", "sale"],
              ["amount_type", "=", "percent"],
              ["amount", "=", 16],
            ],
            fields: ["id", "name", "amount"],
            limit: 1,
          })
        : null,
      mode === "json2"
        ? json2("ir.model.data", "search_read", {
            domain: [
              ["module", "=", "base"],
              ["name", "=", "group_portal"],
            ],
            fields: ["res_id"],
            limit: 1,
          })
        : null,
    ]);

    if (typeof products === "number") {
      console.log(`✔ Productos vendibles: ${products}`);
    }
    if (Array.isArray(taxes)) {
      console.log(
        taxes.length
          ? `✔ IVA 16% encontrado: ${taxes[0].name} (ID ${taxes[0].id})`
          : "⚠ No se encontró IVA 16% de venta. Créalo o define ODOO_IVA_TAX_ID.",
      );
    }
    if (Array.isArray(portal)) {
      console.log(
        portal.length
          ? "✔ Grupo Portal encontrado. Los clientes podrán registrarse."
          : "⚠ No se encontró base.group_portal. Revisa la instalación de Odoo.",
      );
    }
  } catch (error) {
    console.warn(`⚠ Diagnóstico parcial: ${error.message}`);
  }

  console.log(`
Siguiente paso:
  1. Copia los SKU de src/data/catalog.ts a Odoo (default_code).
  2. Configura IVA 16% y moneda MXN.
  3. Crea un usuario de integración con permisos de Ventas, CRM,
     Inventario, Facturación y Empleados.
  4. Genera una API key y colócala en ODOO_API_KEY.
  5. Prueba de nuevo: npm run odoo:check
`);
}

main().catch((error) => {
  fail(error instanceof Error ? error.message : String(error));
});

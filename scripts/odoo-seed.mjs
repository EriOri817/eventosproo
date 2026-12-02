#!/usr/bin/env node
/**
 * Siembra el catálogo de EventosPro en Odoo usando JSON-2.
 * Uso: node scripts/odoo-seed.mjs
 * Requiere ODOO_URL, ODOO_DB y ODOO_API_KEY en .env.local.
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
    if (!process.env[key]) process.env[key] = raw.replace(/^["']|["']$/g, "");
  }
}

loadEnv(path.join(process.cwd(), ".env.local"));

const url = process.env.ODOO_URL?.replace(/\/$/, "");
const db = process.env.ODOO_DB;
const apiKey = process.env.ODOO_API_KEY;

if (!url || !db || !apiKey) {
  console.error("Faltan ODOO_URL, ODOO_DB u ODOO_API_KEY.");
  process.exit(1);
}

const headers = {
  Authorization: `bearer ${apiKey}`,
  "Content-Type": "application/json",
  "X-Odoo-Database": db,
  "User-Agent": "EventosPro-Seed/1.0",
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function call(model, method, body = {}) {
  let lastError;
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const response = await fetch(`${url}/json/2/${model}/${method}`, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    });
    const text = await response.text();
    if (response.status === 429) {
      lastError = new Error(`${model}.${method} 429 Too Many Requests`);
      await sleep(1500 * (attempt + 1));
      continue;
    }
    if (!response.ok) {
      throw new Error(`${model}.${method} ${response.status}: ${text.slice(0, 900)}`);
    }
    return text ? JSON.parse(text) : null;
  }
  throw lastError ?? new Error(`${model}.${method} falló`);
}

async function searchRead(model, domain, fields, options = {}) {
  return call(model, "search_read", {
    domain,
    fields,
    limit: options.limit,
    order: options.order,
  });
}

async function create(model, vals) {
  try {
    const result = await call(model, "create", { vals });
    return Array.isArray(result) ? result[0] : result;
  } catch (error) {
    if (!String(error).includes("vals_list")) throw error;
    const result = await call(model, "create", { vals_list: [vals] });
    return Array.isArray(result) ? result[0] : result;
  }
}

async function write(model, ids, vals) {
  return call(model, "write", { ids, vals });
}

async function ensureCategory(name, parentId) {
  const found = await searchRead(
    "product.category",
    [
      ["name", "=", name],
      ...(parentId ? [["parent_id", "=", parentId]] : []),
    ],
    ["id", "name"],
    { limit: 1 },
  );
  if (found.length) return found[0].id;
  return create("product.category", {
    name,
    ...(parentId ? { parent_id: parentId } : {}),
  });
}

async function main() {
  const catalogModule = await import("../src/data/catalog.ts");
  const catalog = catalogModule.catalog;
  const taxList = await searchRead(
    "account.tax",
    [
      ["type_tax_use", "=", "sale"],
      ["amount_type", "=", "percent"],
      ["amount", "=", 16],
    ],
    ["id", "name"],
    { limit: 1 },
  );
  if (!taxList.length) {
    throw new Error("No se encontró IVA 16% de venta en Odoo.");
  }
  const taxId = taxList[0].id;

  const rootCategory = await ensureCategory("EventosPro", false);
  const categoryIds = {
    package: await ensureCategory("Paquetes", rootCategory),
    product: await ensureCategory("Productos", rootCategory),
    service: await ensureCategory("Servicios", rootCategory),
    staff: await ensureCategory("Personal", rootCategory),
  };

  let internalLocations = [];
  try {
    internalLocations = await searchRead(
      "stock.location",
      [["usage", "=", "internal"]],
      ["id", "complete_name"],
      { limit: 1 },
    );
  } catch (error) {
    if (String(error).includes("does not exist")) {
      console.warn(
        "⚠ El módulo Inventario no está instalado en Odoo; se omite el stock inicial.",
      );
    } else {
      throw error;
    }
  }
  const locationId = internalLocations[0]?.id;

  let created = 0;
  let updated = 0;
  let stockApplied = 0;
  const errors = [];

  for (const [index, item] of catalog.entries()) {
    try {
      const existing = await searchRead(
        "product.product",
        [["default_code", "=", item.sku]],
        ["id", "product_tmpl_id", "name"],
        { limit: 1 },
      );

      const baseVals = {
        name: item.name,
        default_code: item.sku,
        list_price: item.price,
        sale_ok: true,
        purchase_ok: item.kind === "product",
        categ_id: categoryIds[item.kind],
        taxes_id: [[6, 0, [taxId]]],
        description_sale: item.shortDescription,
      };

      let productId;
      if (existing.length) {
        await write("product.template", [existing[0].product_tmpl_id[0]], baseVals);
        productId = existing[0].id;
        updated += 1;
      } else {
        const vals = {
          ...baseVals,
          type: item.kind === "product" ? "consu" : "service",
        };
        if (item.kind === "product" && locationId) vals.is_storable = true;
        let templateId;
        try {
          templateId = await create("product.template", vals);
        } catch (error) {
          if (item.kind === "product" && String(error).includes("is_storable")) {
            delete vals.is_storable;
            templateId = await create("product.template", vals);
          } else {
            throw error;
          }
        }
        const variants = await searchRead(
          "product.product",
          [["product_tmpl_id", "=", templateId]],
          ["id"],
          { limit: 1 },
        );
        productId = variants[0]?.id;
        created += 1;
      }

      if (item.kind === "product" && productId && locationId) {
        const stock = Math.max(10, item.stock ?? 25 + index * 2);
        const quants = await searchRead(
          "stock.quant",
          [
            ["product_id", "=", productId],
            ["location_id", "=", locationId],
          ],
          ["id", "quantity"],
          { limit: 1 },
        );
        if (quants.length) {
          await write("stock.quant", [quants[0].id], {
            inventory_quantity: stock,
          });
          await call("stock.quant", "action_apply_inventory", {
            ids: [quants[0].id],
          });
        } else {
          const quantId = await create("stock.quant", {
            product_id: productId,
            location_id: locationId,
            inventory_quantity: stock,
          });
          await call("stock.quant", "action_apply_inventory", {
            ids: [quantId],
          });
        }
        stockApplied += 1;
      }

      console.log(
        `${existing.length ? "↻" : "+"} ${item.sku.padEnd(18)} ${item.name}`,
      );
      await sleep(350);
    } catch (error) {
      errors.push(`${item.sku}: ${error.message}`);
      console.error(`✖ ${item.sku}: ${error.message}`);
    }
  }

  console.log(`
Resumen:
  Creados: ${created}
  Actualizados: ${updated}
  Stock aplicado: ${stockApplied}
  Errores: ${errors.length}
  IVA: ${taxList[0].name} (ID ${taxId})
  Categoría raíz: ${rootCategory}
  Ubicación inventario: ${internalLocations[0]?.complete_name ?? "no encontrada"}
`);

  if (errors.length) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

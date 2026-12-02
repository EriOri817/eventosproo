import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, Boxes, PackageCheck, Warehouse } from "lucide-react";
import { getInventory } from "@/lib/odoo/repository";

export const metadata: Metadata = {
  title: "Inventario",
};

export const dynamic = "force-dynamic";

export default async function AdminInventoryPage() {
  const inventory = await getInventory().catch(() => []);
  const lowStock = inventory.filter((item) => item.available <= item.reorder);
  const totalStock = inventory.reduce((sum, item) => sum + item.stock, 0);
  const totalAvailable = inventory.reduce((sum, item) => sum + item.available, 0);

  return (
    <div>
      <div>
        <p className="eyebrow">SCM · Inventario</p>
        <h1 className="mt-1 font-display text-4xl font-semibold tracking-[-0.045em]">
          Inventario y disponibilidad.
        </h1>
        <p className="mt-1 text-sm text-muted">
          Stock, reservas y alertas de reabastecimiento desde Odoo.
        </p>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {[
          { label: "SKUs activos", value: inventory.length, icon: <Boxes className="h-4 w-4" /> },
          { label: "Unidades totales", value: totalStock, icon: <Warehouse className="h-4 w-4" /> },
          { label: "Alertas de stock", value: lowStock.length, icon: <AlertTriangle className="h-4 w-4" /> },
        ].map((stat) => (
          <div key={stat.label} className="admin-card flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-coral/10 text-coral">
              {stat.icon}
            </span>
            <div>
              <p className="font-display text-2xl font-semibold">{stat.value}</p>
              <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-muted">
                {stat.label}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-5 admin-card overflow-hidden p-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 px-5 py-4">
          <div>
            <h2 className="font-display text-2xl font-semibold">Existencias</h2>
            <p className="text-[10px] text-muted">
              {totalAvailable} unidades disponibles · {totalStock} en total
            </p>
          </div>
          <span className="rounded-full bg-aqua/10 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-[#00776e]">
            Sincronizado con Odoo
          </span>
        </div>
        {!inventory.length ? (
          <div className="mx-5 mt-5 rounded-xl border border-lemon/50 bg-lemon/20 px-4 py-3 text-[11px] leading-5 text-ink/70">
            No hay datos de inventario. Si usas Odoo, instala el módulo
            <strong> Inventario</strong> y vuelve a ejecutar{" "}
            <code>npm run odoo:seed</code> para cargar el stock inicial.
          </div>
        ) : null}
        <div className="overflow-x-auto">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Producto</th>
                <th>SKU</th>
                <th>Categoría</th>
                <th>Stock</th>
                <th>Reservado</th>
                <th>Disponible</th>
                <th>Nivel</th>
              </tr>
            </thead>
            <tbody>
              {inventory.map((item) => {
                const low = item.available <= item.reorder;
                return (
                  <tr key={item.sku}>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="grid h-8 w-8 place-items-center rounded-lg bg-cream text-ink/50">
                          <PackageCheck className="h-4 w-4" />
                        </div>
                        <span className="text-xs font-semibold">{item.name}</span>
                      </div>
                    </td>
                    <td className="text-[10px] text-muted">{item.sku}</td>
                    <td className="text-xs">{item.category}</td>
                    <td className="text-xs font-bold">{item.stock}</td>
                    <td className="text-xs text-muted">{item.reserved}</td>
                    <td className={`text-xs font-bold ${low ? "text-red-600" : "text-emerald-700"}`}>
                      {item.available}
                    </td>
                    <td className="w-32">
                      <div className="h-1.5 overflow-hidden rounded-full bg-ink/10">
                        <div
                          className={`h-full rounded-full ${low ? "bg-red-400" : "bg-aqua"}`}
                          style={{
                            width: `${Math.min(100, (item.available / Math.max(1, item.stock)) * 100)}%`,
                          }}
                        />
                      </div>
                      <p className="mt-1 text-[9px] text-muted">
                        Reorden: {item.reorder}
                      </p>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="admin-card">
          <h3 className="font-display text-xl font-semibold">Alertas</h3>
          <p className="mt-1 text-[10px] text-muted">
            Artículos en o por debajo del punto de reorden.
          </p>
          <div className="mt-3 space-y-2">
            {lowStock.length ? (
              lowStock.slice(0, 6).map((item) => (
                <div key={item.sku} className="flex items-center justify-between rounded-xl bg-red-50 px-3 py-2">
                  <span className="text-xs font-semibold">{item.name}</span>
                  <span className="text-[10px] font-bold text-red-700">
                    {item.available} / {item.stock}
                  </span>
                </div>
              ))
            ) : (
              <p className="rounded-xl bg-emerald-50 px-3 py-2 text-[10px] font-semibold text-emerald-700">
                Sin alertas. Todo el inventario está por encima del reorden.
              </p>
            )}
          </div>
        </div>
        <div className="admin-card">
          <h3 className="font-display text-xl font-semibold">Siguiente paso</h3>
          <p className="mt-2 text-xs leading-6 text-muted">
            Para ajustar existencias, crear órdenes de compra o transferencias,
            hazlo directamente en Odoo. EventosPro refleja el stock disponible
            para no vender lo que no existe.
          </p>
          <Link href="/admin/integraciones" className="btn-secondary btn-small mt-3">
            Ver integración
          </Link>
        </div>
      </div>
    </div>
  );
}

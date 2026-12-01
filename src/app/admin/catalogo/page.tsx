import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PackageSearch, Sparkles, Boxes, UsersRound } from "lucide-react";
import { getCatalogItems } from "@/lib/odoo/repository";
import { formatCurrency } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Catálogo",
};

export const dynamic = "force-dynamic";

const kindLabels: Record<string, string> = {
  package: "Paquete",
  product: "Producto",
  service: "Servicio",
  staff: "Personal",
};

export default async function AdminCatalogPage() {
  const items = await getCatalogItems().catch(() => []);
  const counts = {
    package: items.filter((item) => item.kind === "package").length,
    product: items.filter((item) => item.kind === "product").length,
    service: items.filter((item) => item.kind === "service").length,
    staff: items.filter((item) => item.kind === "staff").length,
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">ERP · Catálogo</p>
          <h1 className="mt-1 font-display text-4xl font-semibold tracking-[-0.045em]">
            Catálogo y precios.
          </h1>
          <p className="mt-1 text-sm text-muted">
            Productos, paquetes, servicios y personal sincronizados con Odoo.
          </p>
        </div>
        <Link href="/admin/integraciones" className="btn-secondary btn-small">
          <Sparkles className="h-3.5 w-3.5" />
          Sincronización
        </Link>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: "Paquetes", value: counts.package, icon: <Sparkles className="h-4 w-4" /> },
          { label: "Productos", value: counts.product, icon: <Boxes className="h-4 w-4" /> },
          { label: "Servicios", value: counts.service, icon: <PackageSearch className="h-4 w-4" /> },
          { label: "Personal", value: counts.staff, icon: <UsersRound className="h-4 w-4" /> },
        ].map((stat) => (
          <div key={stat.label} className="admin-card flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-coral/10 text-coral">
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
        <div className="border-b border-ink/10 px-5 py-4">
          <h2 className="font-display text-2xl font-semibold">Todos los artículos</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Artículo</th>
                <th>Tipo</th>
                <th>SKU</th>
                <th>Categoría</th>
                <th>Precio</th>
                <th>Stock</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.sku}>
                  <td>
                    <div className="flex items-center gap-2">
                      <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-ink/5">
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          sizes="36px"
                          className="object-cover"
                        />
                      </div>
                      <span className="text-xs font-semibold">{item.name}</span>
                    </div>
                  </td>
                  <td>
                    <span className="rounded-full bg-ink/5 px-2 py-1 text-[9px] font-bold uppercase tracking-[0.08em] text-ink/60">
                      {kindLabels[item.kind] ?? item.kind}
                    </span>
                  </td>
                  <td className="text-[10px] text-muted">{item.sku}</td>
                  <td className="text-xs">{item.category}</td>
                  <td className="text-xs font-bold">{formatCurrency(item.price)}</td>
                  <td className="text-xs">
                    {item.stock !== undefined ? item.stock : "—"}
                  </td>
                  <td>
                    <Link
                      href={`/catalogo/${item.slug}`}
                      className="text-[10px] font-bold text-coral"
                    >
                      Ver
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

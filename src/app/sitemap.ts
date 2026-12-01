import type { MetadataRoute } from "next";
import { catalog } from "@/data/catalog";
import { siteConfig } from "@/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteConfig.url;
  const staticRoutes = [
    "",
    "/paquetes",
    "/productos",
    "/servicios",
    "/personal",
    "/cotizador",
    "/galeria",
    "/nosotros",
    "/faq",
    "/contacto",
    "/aviso-de-privacidad",
    "/terminos",
  ].map((route) => ({
    url: `${base}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1 : 0.7,
  }));

  const itemRoutes = catalog.map((item) => ({
    url: `${base}/catalogo/${item.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));

  return [...staticRoutes, ...itemRoutes];
}

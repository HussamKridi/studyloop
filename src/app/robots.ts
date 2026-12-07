import type { MetadataRoute } from "next";
import { SITE } from "@/lib/constants";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/admin", "/cuenta", "/carrito", "/checkout", "/acceso", "/registro", "/recuperar"] }],
    sitemap: `${SITE.url}/sitemap.xml`,
  };
}

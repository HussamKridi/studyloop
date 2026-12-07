import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { Providers } from "@/components/providers/Providers";
import { SITE } from "@/lib/constants";
import { backendMode, getCategories } from "@/lib/server/catalog";

export const revalidate = 60;

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "StudyLoop — El marketplace del material de estudio",
    template: "%s | StudyLoop",
  },
  description:
    "Compra y vende libros, apuntes originales, papelería, tecnología y material universitario, nuevo y de segunda mano.",
  applicationName: "StudyLoop",
  openGraph: {
    type: "website",
    locale: "es_ES",
    siteName: "StudyLoop",
    title: "StudyLoop — Todo lo que necesitas para estudiar, en un solo lugar",
    description: "Material de estudio nuevo y de segunda mano: libros, tecnología, papelería y más.",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#0b1020",
  width: "device-width",
  initialScale: 1,
};

function BackendBanner() {
  const mode = backendMode();
  if (mode === "firebase") return null;
  return (
    <div className="bg-amber-50 text-center text-[12.5px] text-amber-900">
      <div className="container-page py-2">
        {mode === "demo"
          ? "Vista previa con datos de ejemplo: Firebase todavía no está conectado, así que el registro, la venta y los pedidos están desactivados."
          : "Configuración pendiente: conecta Firebase (ver README) para activar el marketplace."}
      </div>
    </div>
  );
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const categories = await getCategories();
  return (
    <html lang="es" className="h-full">
      <body className="flex min-h-full flex-col">
        <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2">
          Saltar al contenido
        </a>
        <Providers>
          <BackendBanner />
          <Header categories={categories} />
          <main id="contenido" className="flex-1">
            {children}
          </main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}

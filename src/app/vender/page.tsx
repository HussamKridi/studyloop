import type { Metadata } from "next";
import { RequireAuth, VerifyEmailBanner } from "@/components/auth/RequireAuth";
import { SellWizard } from "@/components/sell/SellWizard";
import { getCategories } from "@/lib/server/catalog";

export const metadata: Metadata = {
  title: "Vender un producto",
  description: "Publica tu material de estudio en menos de 2 minutos.",
};

export default async function SellPage() {
  const categories = await getCategories();
  return (
    <div className="container-page py-8 sm:py-12">
      <RequireAuth>
        <div className="mx-auto max-w-3xl">
          <VerifyEmailBanner />
        </div>
        <SellWizard categories={categories} />
      </RequireAuth>
    </div>
  );
}

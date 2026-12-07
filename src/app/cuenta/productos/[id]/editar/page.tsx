import type { Metadata } from "next";
import { EditProduct } from "@/components/dashboard/EditProduct";
import { getCategories } from "@/lib/server/catalog";

export const metadata: Metadata = { title: "Editar anuncio", robots: { index: false } };

export default async function EditPage({ params }: { params: Promise<{ id: string }> }) {
  const [{ id }, categories] = await Promise.all([params, getCategories()]);
  return <EditProduct id={id} categories={categories} />;
}

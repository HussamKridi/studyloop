"use client";

import { SellWizard } from "@/components/sell/SellWizard";
import type { CategoryDef } from "@/lib/constants";
import type { Product } from "@/lib/types";
import { ErrorBox, ListSkeleton } from "./States";
import { useApi } from "./useApi";

function Inner({ id, categories }: { id: string; categories: CategoryDef[] }) {
  const { data, error, loading } = useApi<{ product: Product }>(`/api/products/${id}`);
  if (loading) return <ListSkeleton />;
  if (error || !data) return <ErrorBox text={error ?? "No se ha podido cargar el producto."} />;
  return (
    <>
      <h1 className="mb-8 text-2xl font-extrabold">Editar anuncio</h1>
      <SellWizard categories={categories} initial={data.product} />
    </>
  );
}

export function EditProduct(props: { id: string; categories: CategoryDef[] }) {
  return <Inner {...props} />;
}

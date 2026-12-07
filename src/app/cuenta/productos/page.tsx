import type { Metadata } from "next";
import { MyProducts } from "@/components/dashboard/MyProducts";
export const metadata: Metadata = { title: "Mis productos" };
export default function Page() { return <MyProducts />; }

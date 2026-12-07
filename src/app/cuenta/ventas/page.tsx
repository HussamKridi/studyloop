import type { Metadata } from "next";
import { OrdersList } from "@/components/dashboard/Orders";
export const metadata: Metadata = { title: "Mis ventas" };
export default function Page() { return <OrdersList role="seller" />; }

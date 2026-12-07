import type { Metadata } from "next";
import { CheckoutPage } from "@/components/cart/Cart";
export const metadata: Metadata = { title: "Tramitar pedido", robots: { index: false } };
export default function Page() { return <CheckoutPage />; }

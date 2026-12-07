import type { Metadata } from "next";
import { FavoritesPage } from "@/components/dashboard/Misc";
export const metadata: Metadata = { title: "Favoritos" };
export default function Page() { return <FavoritesPage />; }

import type { Metadata } from "next";
import { Suspense } from "react";
import { Messages } from "@/components/dashboard/Messages";
export const metadata: Metadata = { title: "Mensajes" };
export default function Page() { return <Suspense><Messages /></Suspense>; }

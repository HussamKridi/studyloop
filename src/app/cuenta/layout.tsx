import type { Metadata } from "next";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { DashboardNav } from "@/components/dashboard/DashboardNav";

export const metadata: Metadata = { title: { default: "Mi cuenta", template: "%s | Mi cuenta | StudyLoop" }, robots: { index: false } };

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth>
      <div className="container-page py-6 sm:py-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:gap-10">
          <DashboardNav />
          <div className="min-w-0 flex-1">{children}</div>
        </div>
      </div>
    </RequireAuth>
  );
}

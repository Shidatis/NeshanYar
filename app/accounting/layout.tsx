import DashboardLayoutClient from "@/modules/dashboard/DashboardLayoutClient";
import type { Metadata } from "next";
import type { PropsWithChildren } from "react";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function AccountingLayout({ children }: PropsWithChildren) {
  return <DashboardLayoutClient accounting>{children}</DashboardLayoutClient>;
}

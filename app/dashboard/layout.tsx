import DashboardLayoutClient from "@/modules/dashboard/DashboardLayoutClient";
import type { Metadata } from "next";
import { PropsWithChildren } from "react";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function Layout({ children }: PropsWithChildren) {
  return (
    <DashboardLayoutClient>
      {children}
    </DashboardLayoutClient>
  );
}
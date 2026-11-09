import type { ReactNode } from "react";
import "@/modules/dashboard/design/styles/designs-fonts.css";
import "@/modules/dashboard/design/styles/designs.css";
import "@/modules/dashboard/design/styles/design-shell.css";

/**
 * Design route layout.
 * Loads DesignNext editor CSS only for /dashboard/design.
 * Replicates DesignNext root layout <link> tags for Vazir + Bootstrap Icons
 * (relative font URLs inside those CSS files resolve under /lib/...).
 * Does NOT import DesignNext globals.css body/html rules.
 */
export default function DesignLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-css-tags -- mirrors DesignNext root layout public/lib links */}
      <link rel="stylesheet" href="/lib/vazir-font/dist/font-face.css" />
      {/* eslint-disable-next-line @next/next/no-css-tags -- mirrors DesignNext root layout public/lib links */}
      <link rel="stylesheet" href="/lib/bootstrap-icons/font/bootstrap-icons.css" />
      {children}
    </>
  );
}
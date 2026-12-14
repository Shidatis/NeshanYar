import type { Metadata, Viewport } from "next";
import "./globals.css";
import { iransans, kahroba, shabnam } from "st/constants/fonts";
import {
  APPEARANCE_BOOT_SCRIPT,
  PUBLIC_BRAND,
  PUBLIC_THEME,
} from "st/constants/appearance";
import { THEME_BROWSER_COLORS } from "st/constants/theme";
import { SEO_DEFAULTS } from "st/constants/seo.contants";
import CapacitorRouteGuard from "@/modules/capacitor/CapacitorRouteGuard";
import Providers from "st/provider/Providers";

export const metadata: Metadata = {
  metadataBase: new URL(SEO_DEFAULTS.BASE_URL),

  title: {
    default: SEO_DEFAULTS.DEFAULT_TITLE,
    template: `%s | ${SEO_DEFAULTS.SITE_NAME}`,
  },

  description: SEO_DEFAULTS.DEFAULT_DESCRIPTION,

  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fa"
      className={`bg-surface-defaultWhite h-full antialiased ${iransans.variable} ${shabnam.variable} ${kahroba.variable}`}
      dir="rtl"
      data-scroll-behavior="smooth"
      data-brand={PUBLIC_BRAND}
      data-theme={PUBLIC_THEME}
      suppressHydrationWarning
    >
      <head>
        <meta name="theme-color" content={THEME_BROWSER_COLORS[PUBLIC_THEME]} />
        <script dangerouslySetInnerHTML={{ __html: APPEARANCE_BOOT_SCRIPT }} />
      </head>
      <body className="bg-surface-defaultWhite text-font-default flex min-h-full max-w-[1920px] flex-col">
        <Providers>
          <CapacitorRouteGuard />
          {children}
        </Providers>
      </body>
    </html>
  );
}

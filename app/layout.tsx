import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import "./globals.css";
import { iransans, kahroba, shabnam } from "st/constants/fonts";
import { BRAND_KEY, parseBrand } from "st/constants/brand";
import {
  THEME_BROWSER_COLORS,
  THEME_KEY,
  parseTheme,
} from "st/constants/theme";
import Providers from "st/provider/Providers";

export const metadata: Metadata = {
  title: {
    default: "تابلو‌یار",
    template: "%s | تابلویار",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  viewportFit: "cover",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const brand = parseBrand(cookieStore.get(BRAND_KEY)?.value);
  const theme = parseTheme(cookieStore.get(THEME_KEY)?.value);

  return (
    <html
      lang="fa"
      className={`bg-surface-defaultWhite h-full antialiased ${iransans.variable} ${shabnam.variable} ${kahroba.variable}`}
      dir="rtl"
      data-scroll-behavior="smooth"
      data-brand={brand}
      data-theme={theme}
      suppressHydrationWarning
    >
      <head>
        <meta name="theme-color" content={THEME_BROWSER_COLORS[theme]} />
      </head>
      <body className="bg-surface-defaultWhite text-font-default flex min-h-full max-w-[1920px] flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

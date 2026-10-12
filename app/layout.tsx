import type { Metadata } from "next";
import { cookies } from "next/headers";
import "./globals.css";
import { iransans, shabnam } from "st/constants/fonts";
import { BRAND_KEY, parseBrand } from "st/constants/brand";
import { THEME_KEY, parseTheme } from "st/constants/theme";
import Providers from "st/provider/Providers";

export const metadata: Metadata = {
  title: "نشان یار",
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
      className={`bg-surface-defaultWhite h-full antialiased ${iransans.variable} ${shabnam.variable}`}
      dir="rtl"
      data-brand={brand}
      data-theme={theme}
      suppressHydrationWarning
    >
      <body className="bg-surface-defaultWhite text-font-default flex min-h-full max-w-[1920px] flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { cookies } from "next/headers";
import "./globals.css";
import { iransans, shabnam } from "st/constants/fonts";
import { BRAND_KEY, parseBrand } from "st/constants/brand";
import BrandSwitcher from "st/components/BrandSwitcher";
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

  return (
    <html
      lang="fa"
      className={`h-full antialiased ${iransans.variable} ${shabnam.variable}`}
      dir="rtl"
      data-brand={brand}
      suppressHydrationWarning
    >
      <body className="text-font-default flex min-h-full max-w-[1920px] flex-col">
        <Providers>
          {children}
          <BrandSwitcher initialBrand={brand} />
        </Providers>
      </body>
    </html>
  );
}

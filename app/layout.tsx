import type { Metadata } from "next";
import "./globals.css";
import { iransans, shabnam } from "st/constants/fonts";
import { brandInitScript } from "st/constants/brand";
import BrandSwitcher from "st/components/BrandSwitcher";
import Providers from "st/provider/Providers";

export const metadata: Metadata = {
  title: "نشان یار",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fa"
      className={`h-full antialiased ${iransans.variable} ${shabnam.variable}`}
      dir="rtl"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: brandInitScript }} />
      </head>
      <body className="text-font-default flex min-h-full flex-col">
        <Providers>
          {children}
          <BrandSwitcher />
        </Providers>
      </body>
    </html>
  );
}

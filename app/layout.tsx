import type { Metadata } from "next";
import "./globals.css";
import { iransans, shabnam } from "st/constants/fonts";
import { brandInitScript } from "st/constants/brand";
import BrandSwitcher from "st/components/BrandSwitcher";

export const metadata: Metadata = {
  title: "shidatis-base app",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`h-full antialiased ${iransans.variable} ${shabnam.variable}`}
      dir="rtl"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: brandInitScript }} />
      </head>
      <body className="flex min-h-full flex-col">
        {children}
        <BrandSwitcher />
      </body>
    </html>
  );
}

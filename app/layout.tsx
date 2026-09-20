import type { Metadata } from "next";
import "./globals.css";
import { iransans, shabnam } from "st/constants/fonts";

export const metadata: Metadata = {
  title: "shidatis-base app",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`h-full antialiased ${iransans.variable} ${shabnam.variable}`} dir="rtl">
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}

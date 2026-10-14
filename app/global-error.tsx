"use client";

import { useEffect } from "react";
import "./globals.css";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    if (process.env.NODE_ENV === "development") console.error(error);
  }, [error]);

  return (
    <html lang="fa" dir="rtl">
      <body className="bg-surface-defaultWhite text-font-default p-24x gap-16x flex min-h-screen flex-col items-center justify-center text-center">
        <h1 className="heading-b5">مشکلی پیش آمد</h1>
        <p className="body-base text-font-neutral">
          لطفاً دوباره تلاش کنید. اگر مشکل ادامه داشت، صفحه را دوباره بارگذاری
          کنید.
        </p>
        <button
          type="button"
          onClick={reset}
          className="focus-ring rounded-8r bg-primary-500 px-16x body-base h-9 cursor-pointer text-white"
        >
          تلاش مجدد
        </button>
      </body>
    </html>
  );
}

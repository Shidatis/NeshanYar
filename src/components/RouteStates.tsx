"use client";

import Link from "next/link";
import { useEffect } from "react";
import EmptyPointingIllustration from "st/components/Table/EmptyPointingIllustration";
import TableErrorState from "st/components/Table/TableErrorState";

const linkClassName =
  "focus-ring rounded-8r border-border-default text-font-default hover:bg-surface-default body-base px-16x inline-flex h-9 items-center justify-center border transition-colors";

/** Route-level error (used by route error.tsx files): retry via reset() + back to dashboard */
export const RouteErrorView = ({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) => {
  useEffect(() => {
    if (process.env.NODE_ENV === "development") console.error(error);
  }, [error]);

  return (
    <div className="p-16x md:p-32x gap-16x mx-auto flex w-full max-w-2xl flex-col items-center">
      <TableErrorState
        message="مشکلی در نمایش این صفحه پیش آمد"
        onRefetch={reset}
      />
      <Link href="/dashboard" className={linkClassName}>
        بازگشت به داشبورد
      </Link>
    </div>
  );
};

/** Friendly 404 with a link back */
export const NotFoundView = ({
  href = "/",
  linkLabel = "بازگشت به صفحه اصلی",
}: {
  href?: string;
  linkLabel?: string;
}) => (
  <div className="grow p-16x md:p-32x gap-24x mx-auto flex min-h-[60vh] w-full max-w-md flex-col items-center justify-center text-center">
    <EmptyPointingIllustration className="h-40 w-auto" />
    <div className="gap-8x flex flex-col items-center">
      <p className="heading-b3 text-font-brand">۴۰۴</p>
      <h1 className="heading-b5 text-font-default">صفحه مورد نظر پیدا نشد</h1>
      <p className="body-base text-font-neutral">
        ممکن است آدرس اشتباه باشد یا این صفحه حذف شده باشد.
      </p>
    </div>
    <Link href={href} className={linkClassName}>
      {linkLabel}
    </Link>
  </div>
);

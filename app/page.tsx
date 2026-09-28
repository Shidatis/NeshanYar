"use client";

import Link from "next/link";
import Button from "st/components/Button";

export default function Page() {
  return (
    <div className="mx-auto flex w-full max-w-[1800px] items-center justify-center">
      <Link href="/dashboard" className="mt-48x">
        <Button>داشبورد</Button>
      </Link>
    </div>
  );
}

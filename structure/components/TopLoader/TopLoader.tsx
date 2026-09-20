"use client";
import { useEffect, useState } from "react";
import { loaderController } from "./LoaderController";
import { usePathname } from "next/navigation";

export default function TopLoader() {
  const [progress, setProgress] = useState<number | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    const unsubscribe = loaderController.subscribe(setProgress);
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (loaderController.isLoading()) {
      loaderController.done();
    }
  }, [pathname]);

  if (progress === null) return null;

  return (
    <div className="fixed top-0 left-0 z-[999] h-[3px] w-full">
      <div
        className="bg-primary-default h-full transition-all duration-200"
        style={{ width: `${progress * 100}%` }}
      />
    </div>
  );
}

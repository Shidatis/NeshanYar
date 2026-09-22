"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import LoadingSpinner from "st/components/LoadingSpinner";
import { resolvePostLoginRedirect } from "st/lib/auth-redirect";
import { useUserStore } from "st/store/user";

const Template = ({ children }: { children: React.ReactNode }) => {
  const router = useRouter();
  const pathname = usePathname();
  const { user, authStatus } = useUserStore();

  useEffect(() => {
    if (authStatus !== "authenticated" || !user) return;

    const requested = new URLSearchParams(window.location.search).get(
      "redirect",
    );
    const redirect = resolvePostLoginRedirect(user, requested);

    router.replace(redirect);
  }, [authStatus, router, user, pathname]);

  if (authStatus === "checking" || authStatus === "authenticated") {
    return <LoadingSpinner />;
  }

  return (
    <div className="p-16x relative flex min-h-screen items-center justify-center overflow-hidden">
      <div
        className="absolute inset-0 -z-20 h-full w-full"
        style={{
          backgroundImage:
            "radial-gradient(circle at 100% 50%, #FFFFFF 0%, #F9F7FF 64.24%, #FFFFFF 100%)",
        }}
      />
      {/* eslint-disable-next-line @next/next/no-img-element -- decorative local SVG */}
      <img
        src="/images/auth/auth-bg-ellipse.svg"
        alt=""
        width={1075}
        height={1075}
        className="pointer-events-none absolute top-[12%] left-[40%] -z-10 hidden size-[1075px] max-w-none md:block"
        aria-hidden
      />
      <div className="bg-surface-defaultWhite rounded-24r shadow-lg w-full max-w-[500px] px-16x py-32x md:p-32x">
        {children}
      </div>
    </div>
  );
};

export default Template;

"use client";

import { ReactNode, MouseEvent, useCallback, useEffect } from "react";
import {
  useRouter as useRouterNext,
  usePathname,
  useSearchParams,
} from "next/navigation";
import { loaderController } from "./LoaderController";

interface TLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  children: ReactNode;
}

export const useRouter = () => {
  const router = useRouterNext();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const push = useCallback(
    async (href: string) => {
      const currentUrl =
        pathname +
        (searchParams.toString() ? `?${searchParams.toString()}` : "");

      if (href === currentUrl) {
        return;
      }

      loaderController.start();
      router.push(href);
    },
    [router, pathname, searchParams],
  );

  return { push };
};

export default function TLink({
  href,
  children,
  onClick,
  className,
  ...rest
}: TLinkProps) {
  const { push } = useRouter();
  const router = useRouterNext();
  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    onClick?.(e);
    push(href);
  };
  useEffect(() => {
    router.prefetch(href);
  }, [href, router]);

  return (
    <a href={href} onClick={handleClick} className={className} {...rest}>
      {children}
    </a>
  );
}

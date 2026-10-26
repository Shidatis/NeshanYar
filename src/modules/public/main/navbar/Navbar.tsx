"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { IconHamburgerMenu } from "icons";
import Button from "st/components/Button";
import { tv } from "tailwind-variants";

const navItemLink = tv({
  base: [
    "body-base px-16x py-8x rounded-32r relative z-10 inline-flex items-center justify-center border border-transparent",
    "transform-gpu transition-[color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
    "hover:text-font-brand hover:-translate-y-px",
    "motion-reduce:transition-none motion-reduce:hover:translate-y-0",
    "active:scale-[0.98] active:duration-150 motion-reduce:active:scale-100",
  ],
  variants: {
    isActive: {
      true: "text-font-brand",
      false: "text-font-default",
    },
    isDisabled: {
      true: "text-neutral-300 pointer-events-none cursor-not-allowed",
      false: "",
    },
  },
  compoundVariants: [
    {
      isDisabled: true,
      className: ["hover:text-neutral-300 hover:translate-y-0"],
    },
  ],
});

export const SidebarItems: {
  label: string;
  path: string;
  disabled?: boolean;
}[] = [
  {
    label: "خانه",
    path: "/",
  },
  {
    label: "امکانات تابلویار",
    path: "/features",
  },
  {
    label: "راه‌کار‌های ما",
    path: "/solutions",
  },
  {
    label: "درباره ما",
    path: "/about",
  },
  {
    label: "تماس با ما",
    path: "/contact",
  },
];

function isNavItemActive(pathname: string, path: string) {
  if (path === "/") {
    return pathname === "/";
  }
  return pathname === path || pathname.startsWith(`${path}/`);
}

const Navbar = () => {
  const pathname = usePathname();
  const navRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLSpanElement>(null);
  const itemRefs = useRef(new Map<string, HTMLElement>());
  const [hoveredPath, setHoveredPath] = useState<string | null>(null);
  const [indicator, setIndicator] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);

  const activePath =
    SidebarItems.find((item) => isNavItemActive(pathname, item.path))?.path ??
    null;
  const indicatorPath = hoveredPath ?? activePath;

  const updateIndicator = useCallback(() => {
    const item = indicatorPath ? itemRefs.current.get(indicatorPath) : null;

    if (!item) {
      setIndicator(null);
      return;
    }

    setIndicator({
      x: item.offsetLeft,
      y: item.offsetTop,
      width: item.offsetWidth,
      height: item.offsetHeight,
    });
  }, [indicatorPath]);

  useLayoutEffect(() => {
    updateIndicator();

    const nav = navRef.current;
    if (!nav) return;

    const observer = new ResizeObserver(updateIndicator);
    observer.observe(nav);

    return () => observer.disconnect();
  }, [updateIndicator]);

  useEffect(() => {
    const bar = barRef.current;
    const sentinel = sentinelRef.current;
    if (!bar || !sentinel) return;

    const observer = new IntersectionObserver(([entry]) => {
      bar.toggleAttribute("data-scrolled", !entry?.isIntersecting);
    });
    observer.observe(sentinel);

    return () => observer.disconnect();
  }, []);

  const indicatorStyle = indicator
    ? ({
        width: indicator.width,
        height: indicator.height,
        transform: `translate3d(${indicator.x}px, ${indicator.y}px, 0)`,
      } satisfies CSSProperties)
    : undefined;

  return (
    <>
      <span
        ref={sentinelRef}
        aria-hidden
        className="pointer-events-none absolute top-5 left-0 size-px"
      />
      <div
        ref={barRef}
        className="group/nav pointer-events-none sticky top-0 z-50 w-full"
      >
        <span
          aria-hidden
          className="bg-surface-defaultWhite border-border-subtle -top-24x group-data-scrolled/nav:bg-surface-defaultWhite/90 group-data-scrolled/nav:-translate-y-[20px] lg:group-data-scrolled/nav:-translate-y-36x absolute inset-x-0 bottom-0 -z-10 border-b transition-[translate,background-color] duration-300  ease-out motion-reduce:transition-none"
        >
          {/* Fade-in shadow (opacity instead of animating box-shadow) */}
          <span className="absolute inset-0 opacity-0 shadow-sm transition-opacity duration-300 ease-out group-data-scrolled/nav:opacity-100 motion-reduce:transition-none" />
        </span>
        {/* Mobile */}
        <div className="content-container py-16x gap-24x group-data-scrolled/nav:-translate-y-[10px] pointer-events-auto flex items-center justify-end transition-transform duration-300 ease-out motion-reduce:transition-none lg:hidden">
          <Button
            variant="outlined"
            color="ghost"
            shape="rounded"
            size="md"
            iconOnly
            iconLeft={<IconHamburgerMenu width={24} height={24} />}
            className="bg-surface-default p-8x size-[42px] border-0!"
            aria-label="منو"
          />
          <span className="heading-b4 text-font-default flex-1 origin-right text-right transition-transform duration-300 ease-out group-data-scrolled/nav:scale-85 motion-reduce:transition-none">
            تابلویار
          </span>
        </div>

        {/* Desktop */}
        <div className="content-container pt-32x pb-16x gap-24x group-data-scrolled/nav:-translate-y-[26px] pointer-events-auto hidden items-center justify-between transition-transform duration-300 ease-out motion-reduce:transition-none lg:flex">
          <span className="heading-b4 text-font-default origin-right transition-transform duration-300 ease-out group-data-scrolled/nav:scale-85 motion-reduce:transition-none">
            تابلویار
          </span>
          <div
            ref={navRef}
            className="bg-surface-default p-8x gap-8x relative flex max-w-[550px] flex-1 items-center justify-between rounded-full transition-transform duration-300 ease-out motion-reduce:transition-none group-data-scrolled/nav:scale-92"
            onPointerLeave={() => setHoveredPath(null)}
          >
            <span
              aria-hidden="true"
              style={indicatorStyle}
              className={[
                "bg-surface-brandSubtle pointer-events-none absolute top-0 left-0 rounded-full border",
                "transform-gpu transition-[width,height,transform,border-color,box-shadow,opacity] duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)]",
                "motion-reduce:transition-none",
                indicator ? "opacity-100" : "opacity-0",
                indicatorPath === activePath
                  ? "border-border-brand shadow-[0_4px_16px_-6px_color-mix(in_srgb,var(--color-primary-500)_30%,transparent)]"
                  : "border-border-brandSubtle shadow-[0_7px_22px_-7px_color-mix(in_srgb,var(--color-primary-500)_35%,transparent)]",
              ].join(" ")}
            />
            {SidebarItems.map((item) => {
              const active = isNavItemActive(pathname, item.path);
              const className = navItemLink({
                isActive: active,
                isDisabled: item.disabled ?? false,
              });

              if (item.disabled) {
                return (
                  <span
                    key={item.path}
                    ref={(element) => {
                      if (element) itemRefs.current.set(item.path, element);
                      else itemRefs.current.delete(item.path);
                    }}
                    className={className}
                    aria-disabled="true"
                  >
                    <span className="relative z-10">{item.label}</span>
                  </span>
                );
              }

              return (
                <Link
                  key={item.path}
                  ref={(element) => {
                    if (element) itemRefs.current.set(item.path, element);
                    else itemRefs.current.delete(item.path);
                  }}
                  href={item.path}
                  className={className}
                  aria-current={active ? "page" : undefined}
                  onPointerEnter={() => setHoveredPath(item.path)}
                  onFocus={() => setHoveredPath(item.path)}
                  onBlur={() => setHoveredPath(null)}
                >
                  <span className="nav-underline relative z-10">
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </div>
          <div className="gap-8x flex origin-left items-center justify-end transition-transform duration-300 ease-out motion-reduce:transition-none group-data-scrolled/nav:scale-92">
            <Link href="/dashboard">
              <Button variant="outlined" shape="rounded">
                ورود به پلتفرم
              </Button>
            </Link>
            <Button shape="rounded">خرید اشتراک</Button>
          </div>
        </div>
      </div>
    </>
  );
};

export default Navbar;

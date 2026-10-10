"use client";

import { useEffect, useState } from "react";
import type { Key } from "react-aria-components";
import { Menu, MenuItem, MenuTrigger, Popover, Button as AriaButton } from "react-aria-components";
import { IconAltArrowDown } from "icons";
import {
  BRAND_COLORS,
  BRAND_KEY,
  BRAND_LABELS,
  BRANDS,
  DEFAULT_BRAND,
  parseBrand,
  type BrandId,
} from "st/constants/brand";
import { cn } from "st/utils/utils";

function apply(brand: BrandId) {
  document.documentElement.setAttribute("data-brand", brand);
  localStorage.setItem(BRAND_KEY, brand);
  document.cookie = `${BRAND_KEY}=${brand};path=/;max-age=31536000;SameSite=Lax`;
}

function BrandSwatch({
  color,
  className,
}: {
  color: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "border-border-subtle inline-block size-4 shrink-0 rounded-full border",
        className,
      )}
      style={{ backgroundColor: color }}
    />
  );
}

type BrandSwitcherProps = {
  initialBrand?: BrandId;
  className?: string;
};

const BrandSwitcher = ({ initialBrand, className }: BrandSwitcherProps) => {
  const [brand, setBrand] = useState<BrandId>(
    () =>
      initialBrand ??
      (typeof document !== "undefined"
        ? parseBrand(document.documentElement.getAttribute("data-brand"))
        : DEFAULT_BRAND),
  );

  useEffect(() => {
    const saved = localStorage.getItem(BRAND_KEY);
    if (!saved || !(BRANDS as readonly string[]).includes(saved)) {
      return;
    }
    const parsed = saved as BrandId;
    const baseline =
      initialBrand ??
      parseBrand(document.documentElement.getAttribute("data-brand"));
    if (parsed === baseline) {
      document.cookie = `${BRAND_KEY}=${parsed};path=/;max-age=31536000;SameSite=Lax`;
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setBrand(parsed);
    apply(parsed);
  }, [initialBrand]);

  const select = (next: BrandId) => {
    setBrand(next);
    apply(next);
  };

  const onAction = (key: Key) => {
    select(String(key) as BrandId);
  };

  return (
    <MenuTrigger>
      <AriaButton
        aria-label="انتخاب برند"
        className={cn(
          "gap-8x px-12x border-border-subtle bg-surface-defaultWhite",
          "body-base text-font-default flex h-10.5 items-center rounded-8r border",
          "cursor-pointer outline-none transition-colors",
          "hover:bg-surface-subtle pressed:bg-surface-muted",
          "focus-visible:ring-border-brand focus-visible:ring-2",
          className,
        )}
      >
        <BrandSwatch color={BRAND_COLORS[brand]} className="size-6" />
        <span className="flex-1 truncate text-start">
          رنگبندی: {BRAND_LABELS[brand]}
        </span>
        <IconAltArrowDown width={20} height={20} className="text-font-neutral shrink-0" />
      </AriaButton>
      <Popover
        placement="bottom end"
        offset={8}
        dir="rtl"
        className="entering:animate-in entering:fade-in entering:zoom-in-95 entering:duration-200 exiting:animate-out exiting:fade-out exiting:zoom-out-95 exiting:duration-150 z-50 overflow-visible bg-transparent p-0 shadow-none outline-none"
      >
        <Menu
          aria-label="برندها"
          onAction={onAction}
          selectedKeys={new Set([brand])}
          selectionMode="single"
          className="border-border-subtle bg-surface-defaultWhite py-8x rounded-12r flex min-w-[max(10rem,var(--trigger-width))] flex-col overflow-hidden border shadow-md outline-none rtl"
        >
          {BRANDS.map((id) => (
            <MenuItem
              key={id}
              id={id}
              textValue={BRAND_LABELS[id]}
              className={cn(
                "gap-12x px-12x py-8x body-xs text-font-default flex cursor-pointer items-center outline-none",
                "data-[focused]:bg-surface-brandSubtle data-[hovered]:bg-surface-brandSubtle",
                brand === id && "bg-surface-brandSubtle font-medium",
              )}
            >
              <BrandSwatch color={BRAND_COLORS[id]} />
              <span>{BRAND_LABELS[id]}</span>
            </MenuItem>
          ))}
        </Menu>
      </Popover>
    </MenuTrigger>
  );
};

export default BrandSwitcher;
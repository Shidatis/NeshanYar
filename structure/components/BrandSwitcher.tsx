"use client";

import { useEffect, useState } from "react";
import Button from "st/components/Button";
import {
  BRAND_KEY,
  DEFAULT_BRAND,
  parseBrand,
  type BrandId,
} from "st/constants/brand";

function apply(brand: BrandId) {
  document.documentElement.setAttribute("data-brand", brand);
  localStorage.setItem(BRAND_KEY, brand);
  document.cookie = `${BRAND_KEY}=${brand};path=/;max-age=31536000;SameSite=Lax`;
}

type BrandSwitcherProps = {
  initialBrand?: BrandId;
};

const BrandSwitcher = ({ initialBrand }: BrandSwitcherProps) => {
  const [brand, setBrand] = useState<BrandId>(
    () =>
      initialBrand ??
      (typeof document !== "undefined"
        ? parseBrand(document.documentElement.getAttribute("data-brand"))
        : DEFAULT_BRAND),
  );

  useEffect(() => {
    const saved = localStorage.getItem(BRAND_KEY);
    if (saved !== "crm" && saved !== "shidatis") return;
    const baseline =
      initialBrand ??
      parseBrand(document.documentElement.getAttribute("data-brand"));
    if (saved === baseline) {
      document.cookie = `${BRAND_KEY}=${saved};path=/;max-age=31536000;SameSite=Lax`;
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setBrand(saved);
    apply(saved);
  }, [initialBrand]);

  const select = (next: BrandId) => {
    setBrand(next);
    apply(next);
  };

  return (
    <div
      className="gap-8x flex items-center"
      role="group"
      aria-label="انتخاب طیف رنگی"
    >
      <Button
        type="button"
        size="sm"
        color={brand === "shidatis" ? "primary" : "ghost"}
        variant={brand === "shidatis" ? "default" : "outlined"}
        onPress={() => select("shidatis")}
      >
        جواد
      </Button>
      <Button
        type="button"
        size="sm"
        color={brand === "crm" ? "primary" : "ghost"}
        variant={brand === "crm" ? "default" : "outlined"}
        onPress={() => select("crm")}
      >
        سینا
      </Button>
    </div>
  );
};

export default BrandSwitcher;

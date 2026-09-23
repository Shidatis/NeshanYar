"use client";

import { useEffect, useState } from "react";
import Button from "st/components/Button";
import { BRAND_KEY, type BrandId } from "st/constants/brand";

function apply(brand: BrandId) {
  document.documentElement.setAttribute("data-brand", brand);
  localStorage.setItem(BRAND_KEY, brand);
  document.cookie = `${BRAND_KEY}=${brand};path=/;max-age=31536000;SameSite=Lax`;
}

type BrandSwitcherProps = {
  initialBrand: BrandId;
};

const BrandSwitcher = ({ initialBrand }: BrandSwitcherProps) => {
  const [brand, setBrand] = useState<BrandId>(initialBrand);

  useEffect(() => {
    const saved = localStorage.getItem(BRAND_KEY);
    if (saved !== "crm" && saved !== "shidatis") return;
    if (saved === initialBrand) {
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
      className="bottom-24x right-24x rounded-12r border-border-default bg-surface-defaultWhite gap-8x p-8x fixed z-300 flex items-center border shadow-sm"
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

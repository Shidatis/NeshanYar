"use client";

import { useEffect, useState } from "react";
import Button from "st/components/Button";
import { BRAND_KEY } from "st/constants/brand";

type Brand = "shidatis" | "crm";

function apply(brand: Brand) {
  document.documentElement.setAttribute("data-brand", brand);
  localStorage.setItem(BRAND_KEY, brand);
}

const BrandSwitcher = () => {
  const [brand, setBrand] = useState<Brand>("shidatis");

  useEffect(() => {
    const saved = localStorage.getItem(BRAND_KEY);
    if (saved === "crm" || saved === "shidatis") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setBrand(saved);
      apply(saved);
    }
  }, []);

  const select = (next: Brand) => {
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
        Shidatis
      </Button>
      <Button
        type="button"
        size="sm"
        color={brand === "crm" ? "primary" : "ghost"}
        variant={brand === "crm" ? "default" : "outlined"}
        onPress={() => select("crm")}
      >
        CRM
      </Button>
    </div>
  );
};

export default BrandSwitcher;

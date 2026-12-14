"use client";

import { useSyncExternalStore } from "react";
import {
  BRAND_KEY,
  DEFAULT_BRAND,
  parseBrand,
  type BrandId,
} from "st/constants/brand";

export function applyBrand(brand: BrandId) {
  document.documentElement.setAttribute("data-brand", brand);
  localStorage.setItem(BRAND_KEY, brand);
  document.cookie = `${BRAND_KEY}=${brand};path=/;max-age=31536000;SameSite=Lax`;
}

function subscribeToBrand(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-brand"],
  });
  return () => observer.disconnect();
}

const readBrand = () =>
  parseBrand(document.documentElement.getAttribute("data-brand"));

export function useBrand(initialBrand: BrandId = DEFAULT_BRAND) {
  return useSyncExternalStore(subscribeToBrand, readBrand, () => initialBrand);
}

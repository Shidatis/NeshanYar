"use client";

import { IconHome } from "icons";
import type { ReactNode } from "react";
import { useState } from "react";
import Button from "st/components/Button";
import { ListContainer } from "st/components/ListContainer";
import { GetApi } from "st/constants/api";
import { cn } from "st/utils/utils";
import type { CatalogKind } from "./catalog.types";
import ProductPricingFilters from "./ProductPricingFilters";
import ProductPricingTable from "./ProductPricingTable";

const URL_FILTER_KEYS = ["search", "sortDir"] as const;

const CATALOGS: {
  id: CatalogKind;
  label: string;
  hint: string;
  url: string;
  queryKey: readonly string[];
  prefix: string;
}[] = [
  {
    id: "supplies",
    label: "ملزومات",
    hint: "موارد مربوط به ملزومات",
    url: GetApi.supplies.url,
    queryKey: GetApi.supplies.key,
    prefix: "su_",
  },
  {
    id: "services",
    label: "خدمات",
    hint: "موارد مربوط به خدمات",
    url: GetApi.services.url,
    queryKey: GetApi.services.key,
    prefix: "se_",
  },
];

type Props = {
  addButton: ReactNode;
  enabled: boolean;
};

export default function ProductPricing({ addButton, enabled }: Props) {
  const [catalog, setCatalog] = useState<CatalogKind>("supplies");

  return (
    <div className="gap-16x grid min-w-0">
      <div className="gap-16x flex flex-col justify-between sm:flex-row sm:items-start">
        <div className="gap-8x flex min-w-0 flex-col">
          <h2 className="heading-b6">تنظیمات محصول‌ها</h2>
          <p className="body-base">
            می‌توانید از این بخش قیمت‌گذاری پیش‌فرض محصولات را تغییر دهید یا
            محصول جدید را اضافه کنید.
          </p>
        </div>
        <div className="hidden shrink-0 sm:block">{addButton}</div>
      </div>

      {CATALOGS.map((item) =>
        catalog === item.id ? (
          <ListContainer
            key={item.id}
            url={item.url}
            queryKey={item.queryKey}
            urlFilterPrefix={item.prefix}
            urlFilterKeys={URL_FILTER_KEYS}
            defaultFilters={{ sortDir: "desc" }}
            enabled={enabled}
          >
            <div className="gap-16x grid min-w-0">
              <div className="gap-16x flex min-w-0 flex-col xl:flex-row xl:items-start">
                <div className="gap-8x grid w-full grid-cols-2 xl:w-[28rem] xl:shrink-0">
                  {CATALOGS.map((option) => {
                    const selected = option.id === catalog;
                    return (
                      <Button
                        key={option.id}
                        variant={selected ? "default" : "outlined"}
                        color="primary"
                        aria-pressed={selected}
                        className="h-auto whitespace-normal py-12x"
                        iconLeft={<IconHome className="size-5 shrink-0" />}
                        onPress={() => setCatalog(option.id)}
                      >
                        <span className="gap-2x flex min-w-0 flex-col items-start text-start">
                          <span>{option.label}</span>
                          <span
                            className={cn(
                              "body-xs",
                              selected ? "text-white/80" : "text-font-brand",
                            )}
                          >
                            {option.hint}
                          </span>
                        </span>
                      </Button>
                    );
                  })}
                </div>
                <div className="min-w-0 flex-1">
                  <ProductPricingFilters />
                </div>
              </div>
              <ProductPricingTable onDelete={() => undefined} />
            </div>
          </ListContainer>
        ) : null,
      )}
    </div>
  );
}

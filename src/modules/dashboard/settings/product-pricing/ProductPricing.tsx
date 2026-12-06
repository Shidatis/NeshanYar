"use client";

import { IconHome } from "icons";
import type { ReactNode } from "react";
import { useRef, useState } from "react";
import Button from "st/components/Button";
import { ListContainer } from "st/components/ListContainer";
import {
  ConfirmationModal,
  type ConfirmationModalRef,
} from "st/components/Modal";
import { GetApi, SendApi } from "st/constants/api";
import { cn } from "st/utils/utils";
import type { CatalogKind, CatalogProduct } from "./catalog.types";
import ProductPricingFilters from "./ProductPricingFilters";
import ProductPricingTable from "./ProductPricingTable";
import { useApiMutation } from "st/hooks/useApi";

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
  const deleteRef = useRef<ConfirmationModalRef>(null);
  const [productToDelete, setProductToDelete] = useState<CatalogProduct | null>(
    null,
  );

  const openRemoveProduct = (row: CatalogProduct) => {
    setProductToDelete(row);
    deleteRef.current?.open();
  };

  const { mutate: deleteSupply } = useApiMutation({
    url: SendApi.deleteSupply(productToDelete?.id),
    method: "DELETE",
    invalidateQueries: [GetApi.supplies.key],
    onSuccess: () => {
      deleteRef.current?.close();
    },
  });
  const handleConfirmDelete = () => {
    if (!productToDelete) return;
    deleteSupply(productToDelete.id);
    // setProductToDelete(null);
  };

  return (
    <>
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
                          className="py-12x h-auto whitespace-normal"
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
                <ProductPricingTable onDelete={openRemoveProduct} />
              </div>
            </ListContainer>
          ) : null,
        )}
      </div>
      <ConfirmationModal
        ref={deleteRef}
        title={`شما در حال حذف «${productToDelete?.name ?? ""}» هستید.`}
        description="در صورت تایید، این محصول حذف می‌شود و قابل بازگشت نیست. از انجام عملیات اطمینان حاصل کنید."
        confirmButtonText="تایید حذف"
        handleSubmit={handleConfirmDelete}
      />
    </>
  );
}

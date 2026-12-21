"use client";

import type { ReactNode } from "react";
import { useRef, useState } from "react";
import type { Key } from "react-stately";
import { ListContainer, useListContainer } from "st/components/ListContainer";
import LoadingSpinner from "st/components/LoadingSpinner";
import {
  ConfirmationModal,
  type ConfirmationModalRef,
} from "st/components/Modal";
import RFilledTabs from "st/components/Tab/RFilledTabs";
import { GetApi, SendApi } from "st/constants/api";
import { useApiMutation } from "st/hooks/useApi";
import type {
  CatalogKind,
  CatalogProduct,
  CategoryInterest,
} from "./catalog.types";
import ProductPricingFilters from "./ProductPricingFilters";
import ProductPricingTable from "./ProductPricingTable";
import CategoryInterestTable from "./CategoryInterestTable";

const ProductPricingPanel = ({
  onDelete,
  onEdit,
}: {
  onDelete: (row: CatalogProduct) => void;
  onEdit: (row: CatalogProduct) => void | Promise<unknown>;
}) => {
  const { isLoading } = useListContainer();

  if (isLoading)
    return <LoadingSpinner fullPage={false} className="min-h-60 w-full" />;

  return (
    <div className="gap-16x grid min-w-0">
      <ProductPricingFilters />
      <ProductPricingTable onDelete={onDelete} onEdit={onEdit} />
    </div>
  );
};

const CategoryInterestPanel = ({
  onEdit,
}: {
  onEdit: (row: CategoryInterest) => void | Promise<unknown>;
}) => {
  const { isLoading } = useListContainer();

  if (isLoading)
    return <LoadingSpinner fullPage={false} className="min-h-60 w-full" />;

  return <CategoryInterestTable onEdit={onEdit} />;
};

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
  {
    id: "categories",
    label: "دسته بندی ها",
    hint: "مانند چنلیوم، استیل و ...",
    url: GetApi.categoryPrices.url,
    queryKey: GetApi.categoryPrices.key,
    prefix: "se_",
  },
];

type Props = {
  addButton: ReactNode;
  enabled: boolean;
};

type CatalogEditableKind = "services" | "supplies";

export default function ProductPricing({ addButton, enabled }: Props) {
  const [catalog, setCatalog] = useState<CatalogKind>("supplies");
  const deleteRef = useRef<ConfirmationModalRef>(null);
  const [productToDelete, setProductToDelete] = useState<CatalogProduct | null>(
    null,
  );
  const [deleteKind, setDeleteKind] = useState<CatalogEditableKind>("supplies");

  const openRemoveProduct = (
    row: CatalogProduct,
    type: CatalogEditableKind,
  ) => {
    setProductToDelete(row);
    setDeleteKind(type);
    deleteRef.current?.open();
  };

  const { mutate: deleteProduct, isPending: isDeleting } = useApiMutation({
    url: SendApi.deleteSupply(""),
    method: "DELETE",
    invalidateQueries: [GetApi.supplies.key, GetApi.services.key],
    onSuccess: () => {
      setProductToDelete(null);
      deleteRef.current?.close();
    },
  });
  const { mutateAsync: editProduct } = useApiMutation({
    url: SendApi.editSupply(""),
    method: "PATCH",
    invalidateQueries: [GetApi.supplies.key, GetApi.services.key],
  });
  const handleConfirmDelete = () => {
    if (!productToDelete || isDeleting) return;
    deleteProduct(
      undefined,
      deleteKind === "services"
        ? SendApi.deleteService(productToDelete.id)
        : SendApi.deleteSupply(productToDelete.id),
    );
  };
  const handleEditProduct = (row: CatalogProduct, type: CatalogEditableKind) =>
    editProduct({
      body: { name: row.name, feeToman: row.feeToman },
      url:
        type === "services"
          ? SendApi.editService(row.id)
          : SendApi.editSupply(row.id),
    });

  const changeCatalog = (key: Key) => {
    const next = String(key);
    if (!CATALOGS.some((item) => item.id === next)) return;
    setCatalog(next as CatalogKind);
  };

  const { mutate: editCategoryInterest } = useApiMutation({
    url: GetApi.categoryPrices.url,
    method: "PUT",
    invalidateQueries: [GetApi.categoryPrices.key],
  });
  const handleEditCategoryInterest = (row: CategoryInterest) =>
    editCategoryInterest({
      items: [
        {
          category: row.category,
          percentAdjustment: row.percentAdjustment,
          includeWage: row.includeWage,
        },
      ],
    });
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

        <RFilledTabs
          ariaLabel="تنظیمات محصولات"
          value={catalog}
          onSelectChange={changeCatalog}
          tabListClassName="w-full xl:max-w-55 xl:shrink-0 flex flex-row items-center gap-8x p-8x rounded-8r xl:flex-col "
          tabClassName="rounded-8r px-16x py-8x w-full flex-1 xl:flex-none justify-center text-center [&>span]:w-full [&>span]:items-center [&>span]:text-center"
          className="gap-16x flex w-full flex-col xl:flex-row xl:items-start"
          tabPanelClassName="pt-16x min-w-0 flex-1"
          items={CATALOGS.map((item) => ({
            id: item.id,
            label: item.label,
            hint: item.hint,
            render: (
              <ListContainer
                url={item.url}
                queryKey={item.queryKey}
                params={{}}
                hasPagination={item.id !== "categories"}
                enabled={enabled && catalog === item.id}
              >
                {item.id !== "categories" ? (
                  <ProductPricingPanel
                    onDelete={(row) =>
                      openRemoveProduct(row, item.id as CatalogEditableKind)
                    }
                    onEdit={(row) =>
                      handleEditProduct(row, item.id as CatalogEditableKind)
                    }
                  />
                ) : (
                  <CategoryInterestPanel
                    onEdit={(row) => handleEditCategoryInterest(row)}
                  />
                )}
              </ListContainer>
            ),
          }))}
        />
      </div>
      <ConfirmationModal
        ref={deleteRef}
        title={`شما در حال حذف «${productToDelete?.name ?? ""}» هستید.`}
        description="در صورت تایید، این محصول حذف می‌شود و قابل بازگشت نیست. از انجام عملیات اطمینان حاصل کنید."
        confirmButtonText="تایید حذف"
        handleSubmit={handleConfirmDelete}
        isSubmiting={isDeleting}
      />
    </>
  );
}

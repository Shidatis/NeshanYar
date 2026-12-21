"use client";

import { IconAdd, IconBox } from "icons";
import Button from "st/components/Button";
import { AllTab } from "st/constants/tabular";
import { useModalRef } from "st/hooks/ModalRef";
import AccountingProductDetailsModal from "./AccountingProductDetailsModal";
import AccountingProductFormModal from "./AccountingProductFormModal";
import AccountingProductInitialInventoryModal from "./AccountingProductInitialInventoryModal";
import AccountingProductsFilters from "./AccountingProductsFilters";
import AccountingProductsKpis from "./AccountingProductsKpis";
import AccountingProductsTable from "./AccountingProductsTable";
import type { AccountingProduct } from "./products.types";
import { useAccountingWrite } from "@/modules/dashboard/subscription/useAccountingWrite";

export default function AccountingProducts() {
  const formRef = useModalRef();
  const inventoryRef = useModalRef();
  const detailsRef = useModalRef();
  const canWrite = useAccountingWrite();

  const addButton = (
    <Button
      className="w-full sm:w-auto"
      iconLeft={<IconAdd />}
      onPress={() => formRef.current.open()}
      planLocked={!canWrite} planFeature="accounting"
    >
      افزودن کالا یا خدمت
    </Button>
  );

  return (
    <>
      <div className="p-16x bg-surface-defaultWhite sticky top-0 z-50 shadow sm:hidden">
        {addButton}
      </div>
      <div className="gap-16x p-16x text-font-default grid min-w-0 md:p-0">
        <header className="gap-16x flex items-center justify-between">
          <div className="gap-8x flex flex-col">
            <h1 className="heading-b5 gap-8x flex items-center">
              <IconBox aria-hidden="true" />
              {AllTab.accountingProducts.label}
            </h1>
            <p className="body-base">
              کالاها، ملزومات و خدمات کسب‌وکارتان را تعریف کنید.
            </p>
          </div>
          <div className="hidden shrink-0 sm:block">{addButton}</div>
        </header>
        <AccountingProductsKpis />
        <AccountingProductsFilters />
        <AccountingProductsTable
          onEdit={(product: AccountingProduct) => formRef.current.open(product)}
          onInitialInventory={(product: AccountingProduct) =>
            inventoryRef.current.open({
              id: product.id,
              name: product.name,
              unit: product.unit,
            })
          }
          onMoreDetails={(product: AccountingProduct) =>
            detailsRef.current.open(product)
          }
        />
      </div>
      <AccountingProductFormModal
        ref={formRef}
        onCreatedWithInitialInventory={(product) =>
          inventoryRef.current.open(product)
        }
      />
      <AccountingProductInitialInventoryModal ref={inventoryRef} />
      <AccountingProductDetailsModal ref={detailsRef} />
    </>
  );
}

"use client";

import { IconAdd, IconBox } from "icons";
import { useState } from "react";
import Button from "st/components/Button";
import { AllTab } from "st/constants/tabular";
import AccountingProductDetailsModal from "./AccountingProductDetailsModal";
import AccountingProductFormModal from "./AccountingProductFormModal";
import AccountingProductInitialInventoryModal from "./AccountingProductInitialInventoryModal";
import AccountingProductsFilters from "./AccountingProductsFilters";
import AccountingProductsKpis from "./AccountingProductsKpis";
import AccountingProductsTable from "./AccountingProductsTable";
import type { AccountingProduct } from "./products.types";

export default function AccountingProducts() {
  // TODO: useModal Controller ( Ref )
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] =
    useState<AccountingProduct | null>(null);
  const [isInventoryOpen, setIsInventoryOpen] = useState(false);
  const [inventoryProduct, setInventoryProduct] =
    useState<AccountingProduct | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [detailsProduct, setDetailsProduct] =
    useState<AccountingProduct | null>(null);

  const openAdd = () => {
    setEditingProduct(null);
    setIsFormOpen(true);
  };

  const openEdit = (product: AccountingProduct) => {
    setEditingProduct(product);
    setIsFormOpen(true);
  };

  const openInitialInventory = (product: AccountingProduct) => {
    setInventoryProduct(product);
    setIsInventoryOpen(true);
  };

  const openMoreDetails = (product: AccountingProduct) => {
    setDetailsProduct(product);
    setIsDetailsOpen(true);
  };

  const handleFormOpenChange = (open: boolean) => {
    setIsFormOpen(open);
    if (!open) setEditingProduct(null);
  };

  const handleInventoryOpenChange = (open: boolean) => {
    setIsInventoryOpen(open);
    if (!open) setInventoryProduct(null);
  };

  const handleDetailsOpenChange = (open: boolean) => {
    setIsDetailsOpen(open);
    if (!open) setDetailsProduct(null);
  };

  const addButton = (
    <Button
      className="w-full sm:w-auto"
      iconLeft={<IconAdd />}
      onPress={openAdd}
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
          onEdit={openEdit}
          onInitialInventory={openInitialInventory}
          onMoreDetails={openMoreDetails}
        />
      </div>
      <AccountingProductFormModal
        isOpen={isFormOpen}
        onOpenChange={handleFormOpenChange}
        product={editingProduct}
      />
      <AccountingProductInitialInventoryModal
        isOpen={isInventoryOpen}
        onOpenChange={handleInventoryOpenChange}
        product={inventoryProduct}
      />
      <AccountingProductDetailsModal
        isOpen={isDetailsOpen}
        onOpenChange={handleDetailsOpenChange}
        product={detailsProduct}
      />
    </>
  );
}

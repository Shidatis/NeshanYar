"use client";

import { IconGarage } from "icons";
import Button from "st/components/Button";
import { AllTab } from "st/constants/tabular";
import { useModalRef } from "st/hooks/ModalRef";
import AccountingInventoryAdjustModal from "./AccountingInventoryAdjustModal";
import AccountingInventoryConsumeModal from "./AccountingInventoryConsumeModal";
import AccountingInventoryFilters from "./AccountingInventoryFilters";
import AccountingInventoryKardexModal from "./AccountingInventoryKardexModal";
import AccountingInventoryKpis from "./AccountingInventoryKpis";
import AccountingInventoryReportModal from "./AccountingInventoryReportModal";
import AccountingInventoryStocktakeModal from "./AccountingInventoryStocktakeModal";
import AccountingInventoryTable from "./AccountingInventoryTable";
import { useAccountingWrite } from "@/modules/dashboard/subscription/useAccountingWrite";

export default function AccountingInventory() {
  const kardexRef = useModalRef();
  const consumptionRef = useModalRef();
  const adjustRef = useModalRef();
  const reportRef = useModalRef();
  const stocktakeRef = useModalRef();
  const canWrite = useAccountingWrite();

  const headerActions = (
    <>
      <Button
        color="ghost"
        className="w-full sm:w-auto"
        onPress={() => reportRef.current.open()}
      >
        گزارش انبار
      </Button>
      <Button
        className="w-full sm:w-auto"
        onPress={() => stocktakeRef.current.open()}
        planLocked={!canWrite} planFeature="accounting"
      >
        انبارگردانی
      </Button>
    </>
  );

  return (
    <>
      <div className="gap-8x p-16x bg-surface-defaultWhite sticky top-0 z-50 flex shadow sm:hidden">
        {headerActions}
      </div>
      <div className="gap-16x p-16x text-font-default grid min-w-0 md:p-0">
        <header className="gap-16x flex flex-col justify-between lg:flex-row lg:items-center">
          <div className="gap-8x flex flex-col">
            <h1 className="heading-b5 gap-8x flex items-center">
              <IconGarage aria-hidden="true" />
              {AllTab.accountingInventory.label}
            </h1>
            <p className="body-base">
              خرید موجودی را افزایش می‌دهد و فروش و مصرف از آن کم می‌کنند.
            </p>
          </div>
          <div className="gap-8x hidden shrink-0 sm:flex">{headerActions}</div>
        </header>
        <AccountingInventoryKpis />
        <AccountingInventoryFilters />
        <AccountingInventoryTable
          onKardex={(item) => kardexRef.current.open(item)}
          onConsumption={(item) => consumptionRef.current.open(item)}
          onAdjust={(item) => adjustRef.current.open(item)}
        />
      </div>
      <AccountingInventoryKardexModal ref={kardexRef} />
      <AccountingInventoryConsumeModal ref={consumptionRef} />
      <AccountingInventoryAdjustModal ref={adjustRef} />
      <AccountingInventoryReportModal ref={reportRef} />
      <AccountingInventoryStocktakeModal ref={stocktakeRef} />
    </>
  );
}

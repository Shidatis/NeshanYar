"use client";

import { IconAdd, IconWidget3 } from "icons";
import type { ReactNode } from "react";
import Button from "st/components/Button";
import AccountingFundChequesFilters from "./AccountingFundChequesFilters";
import AccountingFundChequesTable from "./AccountingFundChequesTable";

type Props = {
  addButton: ReactNode;
  toolsButton: ReactNode;
};

export default function AccountingFundCheques({
  addButton,
  toolsButton,
}: Props) {
  return (
    <div className="gap-16x grid min-w-0">
      <div className="gap-8x flex w-full min-w-0 flex-col sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <AccountingFundChequesFilters />
        </div>
        <div className="gap-8x hidden shrink-0 sm:flex">
          {addButton}
          {toolsButton}
        </div>
      </div>
      <AccountingFundChequesTable
        onClear={() => undefined}
        onTransfer={() => undefined}
        onTransferHistory={() => undefined}
        onBounce={() => undefined}
        onRefund={() => undefined}
        onHistory={() => undefined}
      />
    </div>
  );
}

export function AccountingFundAddChequeButton({
  className,
  onPress,
}: {
  className?: string;
  onPress: () => void;
}) {
  return (
    <Button className={className} iconLeft={<IconAdd />} onPress={onPress}>
      ثبت چک جدید
    </Button>
  );
}

export function AccountingFundChequesToolsButton({
  className,
}: {
  className?: string;
}) {
  return (
    <Button
      className={className}
      color="ghost"
      variant="outlined"
      iconLeft={<IconWidget3 />}
      onPress={() => undefined}
    >
      ابزارها
    </Button>
  );
}

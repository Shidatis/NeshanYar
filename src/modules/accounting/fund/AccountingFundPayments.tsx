"use client";

import { IconAdd } from "icons";
import type { ReactNode } from "react";
import Button from "st/components/Button";
import { useAccountingWrite } from "@/modules/dashboard/subscription/useAccountingWrite";
import AccountingFundPaymentsFilters from "./AccountingFundPaymentsFilters";
import AccountingFundPaymentsTable from "./AccountingFundPaymentsTable";

type Props = {
  addButton: ReactNode;
};

export default function AccountingFundPayments({ addButton }: Props) {
  return (
    <div className="gap-16x grid min-w-0">
      <div className="gap-8x flex w-full min-w-0 flex-col sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0 flex-1">
          <AccountingFundPaymentsFilters />
        </div>
        <div className="hidden shrink-0 sm:block">{addButton}</div>
      </div>
      <AccountingFundPaymentsTable onViewDocuments={() => undefined} />
    </div>
  );
}

export function AccountingFundAddPaymentButton({
  className,
  onPress,
}: {
  className?: string;
  onPress: () => void;
}) {
  const canWrite = useAccountingWrite();
  return (
    <Button
      className={className}
      iconLeft={<IconAdd />}
      onPress={onPress}
      planLocked={!canWrite} planFeature="accounting"
    >
      ثبت سند جدید
    </Button>
  );
}

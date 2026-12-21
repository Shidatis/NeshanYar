"use client";

import type { ReactNode } from "react";
import { IconAdd } from "icons";
import Button from "st/components/Button";
import { useAccountingWrite } from "@/modules/dashboard/subscription/useAccountingWrite";
import AccountingFundAccountsFilters from "./AccountingFundAccountsFilters";
import AccountingFundAccountsTable from "./AccountingFundAccountsTable";
import type { AccountingFundAccount } from "./fund.types";

type Props = {
  addButton: ReactNode;
  onEdit: (account: AccountingFundAccount) => void;
  onViewTurnover: (account: AccountingFundAccount) => void;
};

export default function AccountingFundAccounts({
  addButton,
  onEdit,
  onViewTurnover,
}: Props) {
  return (
    <div className="gap-16x grid min-w-0">
      <div className="gap-8x flex w-full min-w-0 flex-col sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <AccountingFundAccountsFilters />
        </div>
        <div className="hidden shrink-0 sm:block">{addButton}</div>
      </div>
      <AccountingFundAccountsTable
        onEdit={onEdit}
        onViewTurnover={onViewTurnover}
      />
    </div>
  );
}

export function AccountingFundAddAccountButton({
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
      افزودن حساب
    </Button>
  );
}

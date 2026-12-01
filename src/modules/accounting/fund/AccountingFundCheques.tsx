"use client";

import { IconAdd, IconWidget3 } from "icons";
import type { ReactNode } from "react";
import ActionMenu from "st/components/ActionMenu";
import Button from "st/components/Button";
import { useModalRef } from "st/hooks/ModalRef";
import AccountingFundChequePassModal from "./AccountingFundChequePassModal";
import AccountingFundChequeSettleModal from "./AccountingFundChequeSettleModal";
import AccountingFundChequeTransferModal from "./AccountingFundChequeTransferModal";
import AccountingFundChequesFilters from "./AccountingFundChequesFilters";
import AccountingFundChequesTable from "./AccountingFundChequesTable";
import type { AccountingCheque } from "./cheques.types";

type Props = {
  addButton: ReactNode;
  toolsButton: ReactNode;
  onEdit: (cheque: AccountingCheque) => void;
};

export default function AccountingFundCheques({
  addButton,
  toolsButton,
  onEdit,
}: Props) {
  const settleRef = useModalRef();
  const passRef = useModalRef();
  const transferRef = useModalRef();

  const openSettle = (cheque: AccountingCheque) =>
    settleRef.current.open(cheque);
  const openPass = (cheque: AccountingCheque) => passRef.current.open(cheque);
  const openTransfer = (cheque: AccountingCheque) =>
    transferRef.current.open(cheque);

  return (
    <>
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
          onSettle={openSettle}
          onPass={openPass}
          onTransfer={openTransfer}
          onTransferHistory={() => undefined}
          onEdit={onEdit}
          onBounce={() => undefined}
          onRefund={() => undefined}
          onHistory={() => undefined}
        />
      </div>
      <AccountingFundChequeSettleModal ref={settleRef} />
      <AccountingFundChequePassModal ref={passRef} />
      <AccountingFundChequeTransferModal ref={transferRef} />
    </>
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

const CHEQUE_TOOLS_ITEMS = [
  {
    id: "inquiry-history",
    label: "تاریخچه استعلام ها",
    onAction: () => undefined,
  },
  {
    id: "bounced-inquiry",
    label: "استعلام چک برگشتی",
    onAction: () => undefined,
  },
  {
    id: "cheque-settings",
    label: "تنظیمات چک‌ها",
    onAction: () => undefined,
  },
  {
    id: "chequebook-management",
    label: "مدیریت دسته‌چک‌ها",
    onAction: () => undefined,
  },
];

export function AccountingFundChequesToolsButton({
  className,
}: {
  className?: string;
}) {
  return (
    <ActionMenu
      ariaLabel="ابزارهای چک"
      trigger={
        <Button
          className={className}
          color="ghost"
          variant="outlined"
          iconLeft={<IconWidget3 />}
        >
          ابزارها
        </Button>
      }
      items={CHEQUE_TOOLS_ITEMS}
    />
  );
}

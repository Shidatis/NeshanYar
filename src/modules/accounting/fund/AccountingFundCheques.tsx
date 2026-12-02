"use client";

import { IconAdd, IconWidget3 } from "icons";
import type { ReactNode } from "react";
import ActionMenu from "st/components/ActionMenu";
import Button from "st/components/Button";
import { useModalRef } from "st/hooks/ModalRef";
import AccountingFundChequeBooksModal from "./AccountingFundChequeBooksModal";
import AccountingFundChequeHistoryModal from "./AccountingFundChequeHistoryModal";
import AccountingFundChequeInquiryModal from "./AccountingFundChequeInquiryModal";
import AccountingFundChequePassModal from "./AccountingFundChequePassModal";
import AccountingFundChequeSettingsModal from "./AccountingFundChequeSettingsModal";
import AccountingFundChequeSettleModal from "./AccountingFundChequeSettleModal";
import AccountingFundChequeTransferModal from "./AccountingFundChequeTransferModal";
import AccountingFundChequesFilters from "./AccountingFundChequesFilters";
import AccountingFundChequesTable from "./AccountingFundChequesTable";
import type { AccountingCheque } from "./cheques.types";

type Props = {
  addButton: ReactNode;
  onEdit: (cheque: AccountingCheque) => void;
};

export default function AccountingFundCheques({ addButton, onEdit }: Props) {
  const settleRef = useModalRef();
  const passRef = useModalRef();
  const transferRef = useModalRef();
  const historyRef = useModalRef();
  const inquiryRef = useModalRef();
  const booksRef = useModalRef();
  const settingsRef = useModalRef();

  const openSettle = (cheque: AccountingCheque) =>
    settleRef.current.open(cheque);
  const openPass = (cheque: AccountingCheque) => passRef.current.open(cheque);
  const openTransfer = (cheque: AccountingCheque) =>
    transferRef.current.open(cheque);
  const openHistory = (cheque: AccountingCheque) =>
    historyRef.current.open(cheque);
  const openInquiry = () => inquiryRef.current.open();
  const openBooks = () => booksRef.current.open();
  const openSettings = () => settingsRef.current.open();

  const toolsButton = (
    <AccountingFundChequesToolsButton
      className="w-full sm:w-auto"
      onBouncedInquiry={openInquiry}
      onChequebookManagement={openBooks}
      onChequeSettings={openSettings}
    />
  );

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
          onHistory={openHistory}
        />
      </div>
      <AccountingFundChequeSettleModal ref={settleRef} />
      <AccountingFundChequePassModal ref={passRef} />
      <AccountingFundChequeTransferModal ref={transferRef} />
      <AccountingFundChequeHistoryModal ref={historyRef} />
      <AccountingFundChequeInquiryModal ref={inquiryRef} />
      <AccountingFundChequeBooksModal ref={booksRef} />
      <AccountingFundChequeSettingsModal ref={settingsRef} />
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

export function AccountingFundChequesToolsButton({
  className,
  onBouncedInquiry,
  onChequebookManagement,
  onChequeSettings,
}: {
  className?: string;
  onBouncedInquiry: () => void;
  onChequebookManagement: () => void;
  onChequeSettings: () => void;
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
      items={[
        {
          id: "inquiry-history",
          label: "تاریخچه استعلام ها",
          onAction: () => undefined,
        },
        {
          id: "bounced-inquiry",
          label: "استعلام چک برگشتی",
          onAction: onBouncedInquiry,
        },
        {
          id: "cheque-settings",
          label: "تنظیمات چک‌ها",
          onAction: onChequeSettings,
        },
        {
          id: "chequebook-management",
          label: "مدیریت دسته‌چک‌ها",
          onAction: onChequebookManagement,
        },
      ]}
    />
  );
}

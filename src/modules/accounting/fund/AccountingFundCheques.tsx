"use client";

import { IconAdd, IconWidget3 } from "icons";
import type { ReactNode } from "react";
import ActionMenu from "st/components/ActionMenu";
import Button from "st/components/Button";
import { useAccountingWrite } from "@/modules/dashboard/subscription/useAccountingWrite";
import { useModalRef } from "st/hooks/ModalRef";
import AccountingFundChequeBooksModal from "./AccountingFundChequeBooksModal";
import AccountingFundChequeHistoryModal from "./AccountingFundChequeHistoryModal";
import AccountingFundChequeCorrectBounceModal from "./AccountingFundChequeCorrectBounceModal";
import AccountingFundChequeCorrectRefundModal from "./AccountingFundChequeCorrectRefundModal";
import AccountingFundChequeCorrectSettlementModal from "./AccountingFundChequeCorrectSettlementModal";
import AccountingFundChequeCorrectTransferModal from "./AccountingFundChequeCorrectTransferModal";
import AccountingFundChequeInquiryHistoryModal from "./AccountingFundChequeInquiryHistoryModal";
import AccountingFundChequeInquiryModal from "./AccountingFundChequeInquiryModal";
import AccountingFundChequeInquiryResultModal from "./AccountingFundChequeInquiryResultModal";
import AccountingFundChequePassModal from "./AccountingFundChequePassModal";
import AccountingFundChequeBounceModal from "./AccountingFundChequeBounceModal";
import AccountingFundChequeCancelModal from "./AccountingFundChequeCancelModal";
import AccountingFundChequeRefundModal from "./AccountingFundChequeRefundModal";
import AccountingFundChequeRepresentModal from "./AccountingFundChequeRepresentModal";
import AccountingFundChequeSettingsModal from "./AccountingFundChequeSettingsModal";
import AccountingFundChequeSettleModal from "./AccountingFundChequeSettleModal";
import AccountingFundChequeTransferHistoryModal from "./AccountingFundChequeTransferHistoryModal";
import AccountingFundChequeTransferModal from "./AccountingFundChequeTransferModal";
import AccountingFundChequesFilters from "./AccountingFundChequesFilters";
import AccountingFundChequesTable from "./AccountingFundChequesTable";
import type {
  AccountingCheque,
  AccountingChequeInquiry,
} from "./cheques.types";

type Props = {
  addButton: ReactNode;
  onEdit: (cheque: AccountingCheque) => void;
};

export default function AccountingFundCheques({ addButton, onEdit }: Props) {
  const settleRef = useModalRef();
  const passRef = useModalRef();
  const transferRef = useModalRef();
  const correctTransferRef = useModalRef();
  const correctSettlementRef = useModalRef();
  const correctBounceRef = useModalRef();
  const representRef = useModalRef();
  const refundRef = useModalRef();
  const correctRefundRef = useModalRef();
  const cancelRef = useModalRef();
  const bounceRef = useModalRef();
  const transferHistoryRef = useModalRef();
  const historyRef = useModalRef();
  const inquiryRef = useModalRef();
  const inquiryHistoryRef = useModalRef();
  const inquiryResultRef = useModalRef();
  const booksRef = useModalRef();
  const settingsRef = useModalRef();

  const openSettle = (cheque: AccountingCheque) =>
    settleRef.current.open(cheque);
  const openPass = (cheque: AccountingCheque) => passRef.current.open(cheque);
  const openTransfer = (cheque: AccountingCheque) =>
    transferRef.current.open(cheque);
  const openCorrectTransfer = (cheque: AccountingCheque) =>
    correctTransferRef.current.open(cheque);
  const openCorrectSettlement = (cheque: AccountingCheque) =>
    correctSettlementRef.current.open(cheque);
  const openCorrectBounce = (cheque: AccountingCheque) =>
    correctBounceRef.current.open(cheque);
  const openRepresent = (cheque: AccountingCheque) =>
    representRef.current.open(cheque);
  const openRefund = (cheque: AccountingCheque) =>
    refundRef.current.open(cheque);
  const openCorrectRefund = (cheque: AccountingCheque) =>
    correctRefundRef.current.open(cheque);
  const openBounce = (cheque: AccountingCheque) =>
    bounceRef.current.open(cheque);
  const openCancel = (cheque: AccountingCheque) =>
    cancelRef.current.open(cheque);
  const openTransferHistory = (cheque: AccountingCheque) =>
    transferHistoryRef.current.open(cheque);
  const openHistory = (cheque: AccountingCheque) =>
    historyRef.current.open(cheque);
  const openInquiry = () => inquiryRef.current.open();
  const openInquiryHistory = () => inquiryHistoryRef.current.open();
  const openInquiryResult = (inquiry: AccountingChequeInquiry) =>
    inquiryResultRef.current.open(inquiry);
  const openBooks = () => booksRef.current.open();
  const openSettings = () => settingsRef.current.open();

  const toolsButton = (
    <AccountingFundChequesToolsButton
      className="w-full sm:w-auto"
      onInquiryHistory={openInquiryHistory}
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
          onCorrectSettlement={openCorrectSettlement}
          onRepresent={openRepresent}
          onCorrectBounce={openCorrectBounce}
          onTransfer={openTransfer}
          onCorrectTransfer={openCorrectTransfer}
          onTransferHistory={openTransferHistory}
          onEdit={onEdit}
          onBounce={openBounce}
          onRefund={openRefund}
          onCorrectRefund={openCorrectRefund}
          onCancel={openCancel}
          onHistory={openHistory}
        />
      </div>
      <AccountingFundChequeSettleModal ref={settleRef} />
      <AccountingFundChequePassModal ref={passRef} />
      <AccountingFundChequeTransferModal ref={transferRef} />
      <AccountingFundChequeCorrectTransferModal ref={correctTransferRef} />
      <AccountingFundChequeCorrectSettlementModal ref={correctSettlementRef} />
      <AccountingFundChequeCorrectBounceModal ref={correctBounceRef} />
      <AccountingFundChequeRepresentModal ref={representRef} />
      <AccountingFundChequeRefundModal ref={refundRef} />
      <AccountingFundChequeCorrectRefundModal ref={correctRefundRef} />
      <AccountingFundChequeCancelModal ref={cancelRef} />
      <AccountingFundChequeBounceModal ref={bounceRef} />
      <AccountingFundChequeTransferHistoryModal ref={transferHistoryRef} />
      <AccountingFundChequeHistoryModal ref={historyRef} />
      <AccountingFundChequeInquiryModal
        ref={inquiryRef}
        onInquiryResult={openInquiryResult}
      />
      <AccountingFundChequeInquiryHistoryModal
        ref={inquiryHistoryRef}
        onOpenResult={openInquiryResult}
      />
      <AccountingFundChequeInquiryResultModal ref={inquiryResultRef} />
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
  const canWrite = useAccountingWrite();
  return (
    <Button
      className={className}
      iconLeft={<IconAdd />}
      onPress={onPress}
      planLocked={!canWrite} planFeature="accounting"
    >
      ثبت چک جدید
    </Button>
  );
}

export function AccountingFundChequesToolsButton({
  className,
  onInquiryHistory,
  onBouncedInquiry,
  onChequebookManagement,
  onChequeSettings,
}: {
  className?: string;
  onInquiryHistory: () => void;
  onBouncedInquiry: () => void;
  onChequebookManagement: () => void;
  onChequeSettings: () => void;
}) {
  const canWrite = useAccountingWrite();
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
          onAction: onInquiryHistory,
        },
        {
          id: "bounced-inquiry",
          label: "استعلام چک برگشتی",
          onAction: onBouncedInquiry,
        },
        {
          id: "cheque-settings",
          label: "تنظیمات چک‌ها",
          planLocked: !canWrite, planFeature: "accounting",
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

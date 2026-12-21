"use client";

import { IconCashOut } from "icons";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { Key } from "react-stately";
import { ListContainer } from "st/components/ListContainer";
import RUnderlineTabs from "st/components/Tab/RUnderlineTabs";
import { GetApi } from "st/constants/api";
import { AllTab } from "st/constants/tabular";
import { useModalRef } from "st/hooks/ModalRef";
import AccountingFundAccountFormModal from "./AccountingFundAccountFormModal";
import AccountingFundAccountLedgerModal from "./AccountingFundAccountLedgerModal";
import AccountingFundAccounts, {
  AccountingFundAddAccountButton,
} from "./AccountingFundAccounts";
import AccountingFundChequeFormModal from "./AccountingFundChequeFormModal";
import AccountingFundCheques, {
  AccountingFundAddChequeButton,
} from "./AccountingFundCheques";
import AccountingFundKpis from "./AccountingFundKpis";
import AccountingFundPaymentFormModal from "./AccountingFundPaymentFormModal";
import AccountingFundPayments, {
  AccountingFundAddPaymentButton,
} from "./AccountingFundPayments";
import AccountingFundBalanceDiscrepancy from "./AccountingFundBalanceDiscrepancy";
import type { AccountingCheque } from "./cheques.types";
import type { AccountingFundAccount } from "./fund.types";

const ACCOUNTS_URL_FILTER_KEYS = ["search", "sortDir"] as const;
const PAYMENTS_URL_FILTER_KEYS = [
  "search",
  "accountType",
  "fromDate",
  "toDate",
  "sortDir",
] as const;
const CHEQUES_URL_FILTER_KEYS = [
  "search",
  "type",
  "status",
  "sortDir",
] as const;
const BALANCE_DISCREPANCY_URL_FILTER_KEYS = [
  "search",
  "type",
  "mismatchedOnly",
] as const;

const FUND_TABS = [
  "accounts",
  "receipts-payments",
  "checks",
  "balance-discrepancy",
] as const;

type FundTab = (typeof FUND_TABS)[number];

const isFundTab = (value: string | null): value is FundTab =>
  !!value && (FUND_TABS as readonly string[]).includes(value);

const readTabParam = (value: string | null): FundTab =>
  isFundTab(value) ? value : "accounts";

export default function AccountingFund() {
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<FundTab>(() =>
    readTabParam(searchParams.get("tab")),
  );

  const formRef = useModalRef();
  const ledgerRef = useModalRef();
  const chequeFormRef = useModalRef();
  const paymentFormRef = useModalRef();
  const isAccountsTab = tab === "accounts";
  const isPaymentsTab = tab === "receipts-payments";
  const isChequesTab = tab === "checks";
  const isBalanceDiscrepancyTab = tab === "balance-discrepancy";

  // Sync when Next navigates here with a different ?tab=
  useEffect(() => {
    const next = readTabParam(searchParams.get("tab"));
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTab((current) => (current === next ? current : next));
  }, [searchParams]);

  const changeTab = (key: Key) => {
    const nextTab = String(key);
    if (!isFundTab(nextTab)) return;
    setTab(nextTab);

    const next = new URLSearchParams(
      typeof window !== "undefined" ? window.location.search : "",
    );
    next.set("tab", nextTab);
    const qs = next.toString();
    window.history.replaceState(
      window.history.state,
      "",
      qs ? `?${qs}` : window.location.pathname,
    );
  };

  const openAddAccount = () => formRef.current.open();
  const openEditAccount = (account: AccountingFundAccount) =>
    formRef.current.open(account);
  const openLedger = (account: AccountingFundAccount) =>
    ledgerRef.current.open(account);
  const openAddCheque = () => chequeFormRef.current.open();
  const openEditCheque = (cheque: AccountingCheque) =>
    chequeFormRef.current.open(cheque);
  const openAddPayment = () => paymentFormRef.current.open();

  const addAccountButton = (
    <AccountingFundAddAccountButton
      className="w-full sm:w-auto"
      onPress={openAddAccount}
    />
  );

  const addPaymentButton = (
    <AccountingFundAddPaymentButton
      className="w-full sm:w-auto"
      onPress={openAddPayment}
    />
  );

  const addChequeButton = (
    <AccountingFundAddChequeButton
      className="w-full sm:w-auto"
      onPress={openAddCheque}
    />
  );

  const stickyButton = isAccountsTab
    ? addAccountButton
    : isPaymentsTab
      ? addPaymentButton
      : isChequesTab
        ? addChequeButton
        : null;

  return (
    <>
      <div className="gap-16x p-16x text-font-default grid min-w-0 md:p-0">
        <header className="gap-8x flex flex-col">
          <h1 className="heading-b5 gap-8x flex items-center">
            <IconCashOut aria-hidden="true" />
            {AllTab.accountingFund.label}
          </h1>
          <p className="body-base">
            حساب‌های بانکی، صندوق‌ها و تنخواه‌های کسب‌وکار را تعریف کنید.
          </p>
        </header>
        <AccountingFundKpis />
      </div>
      {stickyButton ? (
        <div className="p-16x bg-surface-defaultWhite sticky top-0 z-50 shadow sm:hidden">
          {stickyButton}
        </div>
      ) : null}
      <div className="gap-16x p-16x text-font-default grid min-w-0 md:px-0 ">
        <RUnderlineTabs
          ariaLabel="بخش‌های صندوق و بانک"
          items={[
            {
              id: "accounts",
              label: "حساب‌ها",
              render: (
                <ListContainer
                  url={GetApi.accountingFundAccounts.url}
                  queryKey={GetApi.accountingFundAccounts.key}
                  urlFilterPrefix="fa_"
                  urlFilterKeys={ACCOUNTS_URL_FILTER_KEYS}
                  defaultFilters={{ sortDir: "desc" }}
                  enabled={isAccountsTab}
                >
                  <AccountingFundAccounts
                    addButton={addAccountButton}
                    onEdit={openEditAccount}
                    onViewTurnover={openLedger}
                  />
                </ListContainer>
              ),
            },
            {
              id: "receipts-payments",
              label: "دریافت و پرداخت",
              render: (
                <ListContainer
                  url={GetApi.accountingPayments.url}
                  queryKey={GetApi.accountingPayments.key}
                  urlFilterPrefix="fp_"
                  urlFilterKeys={PAYMENTS_URL_FILTER_KEYS}
                  defaultFilters={{ sortDir: "desc" }}
                  enabled={isPaymentsTab}
                >
                  <AccountingFundPayments addButton={addPaymentButton} />
                </ListContainer>
              ),
            },
            {
              id: "checks",
              label: "مدیریت چک‌ها",
              render: (
                <ListContainer
                  url={GetApi.accountingCheques.url}
                  queryKey={GetApi.accountingCheques.key}
                  urlFilterPrefix="fc_"
                  urlFilterKeys={CHEQUES_URL_FILTER_KEYS}
                  defaultFilters={{ sortDir: "desc" }}
                  enabled={isChequesTab}
                >
                  <AccountingFundCheques
                    addButton={addChequeButton}
                    onEdit={openEditCheque}
                  />
                </ListContainer>
              ),
            },
            {
              id: "balance-discrepancy",
              label: "مغایرت مانده‌ها",
              render: (
                <ListContainer
                  url={GetApi.accountingFundBalanceDiscrepancies.url}
                  queryKey={GetApi.accountingFundBalanceDiscrepancies.key}
                  urlFilterPrefix="fbd_"
                  urlFilterKeys={BALANCE_DISCREPANCY_URL_FILTER_KEYS}
                  enabled={isBalanceDiscrepancyTab}
                >
                  <AccountingFundBalanceDiscrepancy />
                </ListContainer>
              ),
            },
          ]}
          value={tab}
          onSelectChange={changeTab}
          tabPanelClassName="pt-16x"
        />
      </div>
      <AccountingFundAccountFormModal ref={formRef} />
      <AccountingFundAccountLedgerModal ref={ledgerRef} />
      <AccountingFundChequeFormModal ref={chequeFormRef} />
      <AccountingFundPaymentFormModal ref={paymentFormRef} />
    </>
  );
}

"use client";

import { canAccessWallet } from "@/modules/dashboard/wallet/canAccessWallet";
import { IconAdd, IconWalletMoney } from "icons";
import dynamic from "next/dynamic";
import Button from "st/components/Button";
import { useModalRef } from "st/hooks/ModalRef";
import { useUserStore } from "st/store/user";
import FinancialTransactionsFilters from "./FinancialTransactionsFilters";
import FinancialTransactionsKpis from "./FinancialTransactionsKpis";
import FinancialTransactionsTable from "./FinancialTransactionsTable";

const ChargeWalletModal = dynamic(
  () => import("@/modules/dashboard/wallet/ChargeWalletModal"),
  { ssr: false },
);

const FinancialTransactions = () => {
  const workspace = useUserStore((s) => s.user?.activeWorkspace);
  const canSeeWallet = canAccessWallet(workspace);
  const chargeRef = useModalRef();

  const openChargeModal = () => chargeRef.current.open();

  return (
    <>
      {canSeeWallet ? (
        <div className="gap-8x p-16x bg-surface-defaultWhite sticky top-0 z-50 flex shadow sm:hidden">
          <Button
            iconLeft={<IconAdd className="shrink-0" />}
            onPress={openChargeModal}
            className="w-full"
          >
            افزایش موجودی کیف‌پول
          </Button>
        </div>
      ) : null}

      <div className="gap-16x p-16x grid min-w-0">
        <div className="gap-16x flex flex-col justify-between lg:flex-row lg:items-center">
          <div className="gap-8x flex flex-col">
            <div className="gap-8x flex items-center">
              <IconWalletMoney />
              <h5 className="heading-b5">تراکنش‌های مالی</h5>
            </div>
            <p className="body-base">
              تمام تراکنش‌های مربوط به کیف‌پول، اعتبار پیامکی یا اعتبار اسناد را
              اینجا ببینید.
            </p>
          </div>
          {canSeeWallet ? (
            <Button
              iconLeft={<IconAdd className="shrink-0" />}
              onPress={openChargeModal}
              className="hidden sm:block"
            >
              افزایش موجودی کیف‌پول
            </Button>
          ) : null}
        </div>

        <FinancialTransactionsKpis />
        <FinancialTransactionsFilters />
        <FinancialTransactionsTable />
      </div>

      {canSeeWallet ? <ChargeWalletModal ref={chargeRef} /> : null}
    </>
  );
};

export default FinancialTransactions;

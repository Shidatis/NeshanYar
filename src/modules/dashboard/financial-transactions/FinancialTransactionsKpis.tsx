"use client";

import KpiCard from "@/components/KpiCard";
import { canAccessWallet } from "@/modules/dashboard/wallet/canAccessWallet";
import {
  getWalletBalanceToman,
  type WalletResponse,
} from "@/modules/dashboard/wallet/wallet.types";
import { GetApi } from "st/constants/api";
import { useApiQuery } from "st/hooks/useApi";
import { useUserStore } from "st/store/user";
import { formatNumber } from "st/utils/parser";

const FinancialTransactionsKpis = () => {
  const workspace = useUserStore((s) => s.user?.activeWorkspace);
  const canSeeWallet = canAccessWallet(workspace);

  const { data: walletData } = useApiQuery<WalletResponse>({
    url: GetApi.wallet.url,
    queryKey: GetApi.wallet.key,
    queryOptions: { enabled: canSeeWallet },
  });

  const balance = getWalletBalanceToman(walletData);

  return (
    <div className="gap-16x grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
      <KpiCard
        title="موجودی کیف پول"
        value={
          canSeeWallet && balance != null ? formatNumber(balance) : undefined
        }
        color="white"
        variant="outlined"
      />
      <KpiCard
        title="تراکنش‌های انجام شده"
        value={undefined}
        color="white"
        variant="outlined"
      />
      <KpiCard
        title="تراکنش‌های ناموفق"
        value={undefined}
        color="white"
        variant="outlined"
        className="sm:col-span-2 lg:col-span-1"
      />
    </div>
  );
};

export default FinancialTransactionsKpis;

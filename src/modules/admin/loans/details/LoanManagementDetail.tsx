"use client";

import KpiCard from "@/components/KpiCard";
import LoanManagementDetailTabs from "@/modules/admin/loans/details/LoanManagementDetailTabs";
import LoanRejectModal from "@/modules/admin/loans/details/LoanRejectModal";
import type { LoanManagementDetailData } from "@/modules/admin/loans/details/loanManagementDetail.types";
import { canDecideLoanStatus } from "@/modules/dashboard/loans/loanStatus";
import { IconCheck, IconClose } from "icons";
import { useRouter } from "next/navigation";
import BackButton from "st/components/BackButton";
import Button from "st/components/Button";
import { useListContainer } from "st/components/ListContainer";
import LoadingSpinner from "st/components/LoadingSpinner";
import { GetApi, SendApi } from "st/constants/api";
import { useModalRef } from "st/hooks/ModalRef";
import { useApiMutation } from "st/hooks/useApi";
import { formatNumber } from "st/utils/parser";
import { toJalali } from "st/utils/utils";

const LoanManagementDetail = () => {
  const { data, isLoading } = useListContainer();
  const router = useRouter();
  const rejectLoanRef = useModalRef();
  const loanData = data?.data as LoanManagementDetailData | undefined;
  const canDecide = canDecideLoanStatus(loanData?.status);
  const { mutate: changeStatus } = useApiMutation({
    url: SendApi.adminChangeStatus(loanData?.id),
    method: "PATCH",
    invalidateQueries: [
      GetApi.adminLoans.key,
      ...(loanData?.id ? [GetApi.adminLoanDetail.key(loanData.id)] : []),
    ],
    onSuccess: () => {
      router.push("/admin/loan-management");
    },
  });

  const openLoanChat = () => {
    if (!loanData?.id) return;
    const params = new URLSearchParams();
    if (loanData.chatUrl) {
      const chatUrl = loanData.chatUrl.trim();
      params.set("token", chatUrl.replace(/\/+$/, "").slice(-5));
      try {
        const url = new URL(chatUrl, window.location.origin);
        const fromPath = url.pathname.match(
          /\/(?:admin\/)?conversations\/([^/]+)/,
        )?.[1];
        const conversationId = url.searchParams.get("c") || fromPath;
        if (conversationId && conversationId !== loanData.id) {
          params.set("c", conversationId);
        }
      } catch {
        // token-only query is enough for like API
      }
    }
    const qs = params.toString();
    router.push(`/admin/conversations/${loanData.id}${qs ? `?${qs}` : ""}`);
  };

  if (isLoading) return <LoadingSpinner />;
  return (
    <div className="gap-32x flex flex-col">
      <div className="gap-32x flex flex-col lg:flex-row lg:items-center lg:justify-between">
        <div className="p-16x shadow-bDefault2 md:hidden md:p-0 md:shadow-none">
          <Button
            className="w-full"
            variant="outlined"
            onPress={openLoanChat}
            isDisabled={!loanData?.id}
          >
            صفحه گفتگو
          </Button>
        </div>
        <div className="px-16x w-full md:hidden">
          <BackButton
            className="w-full"
            fallbackHref="/admin/loan-management"
          />
        </div>
        <div className="gap-8x px-16x flex flex-col md:px-0">
          <h5 className="heading-b5">{`شماره پرونده: ${loanData?.id} | ${loanData?.customerName}`}</h5>
          <p className="body-base">بررسی و مدیریت درخواست</p>
        </div>
        <div className="gap-8x px-16x flex flex-col justify-end sm:flex-row-reverse sm:items-center md:px-0">
          <BackButton
            fallbackHref="/admin/loan-management"
            className="hidden md:block"
          />
          <Button
            iconLeft={<IconCheck width={24} height={24} />}
            onPress={() => changeStatus({ status: "approved" })}
            isDisabled={!canDecide}
          >
            تایید وام
          </Button>
          <Button
            iconLeft={<IconClose width={24} height={24} />}
            variant="outlined"
            color="error"
            isDisabled={!canDecide}
            onPress={() => {
              if (!canDecide || !loanData?.id) return;
              rejectLoanRef.current?.open({ id: loanData.id });
            }}
          >
            رد درخواست وام
          </Button>
          <Button
            variant="outlined"
            className="hidden md:block"
            onPress={openLoanChat}
            isDisabled={!loanData?.id}
          >
            صفحه گفتگو
          </Button>
        </div>
      </div>
      <div className="gap-16x px-16x grid grid-cols-1 md:grid-cols-2 md:px-0 lg:grid-cols-4">
        <KpiCard
          title="تابلوساز ثبت کننده"
          value={loanData?.workspaceName ?? "--"}
          color="white"
          variant="outlined"
          valueClassName="text-font-brand"
        />
        <KpiCard
          title="مشتری"
          value={loanData?.customerName}
          color="white"
          variant="outlined"
          valueClassName="text-font-brand"
        />
        <KpiCard
          title="تاریخ درخواست"
          value={toJalali(loanData?.createdAt)}
          color="white"
          variant="outlined"
          valueClassName="text-font-brand"
        />
        <KpiCard
          title="مبلغ درخواستی"
          value={`${formatNumber(loanData?.requestedAmountToman ?? 0)} تومان`}
          color="white"
          variant="outlined"
          valueClassName="text-font-brand"
        />
      </div>
      <div className="px-16x md:px-0">
        <LoanManagementDetailTabs loanData={loanData} />
      </div>
      <LoanRejectModal ref={rejectLoanRef} />
    </div>
  );
};

export default LoanManagementDetail;

"use client";

import { IconArrowLeft } from "icons";
import { useRouter } from "next/navigation";
import Button from "st/components/Button";
import { useListContainer } from "st/components/ListContainer";
import RUnderlineTabs from "st/components/Tab/RUnderlineTabs";
import { AllTab } from "st/constants/tabular";
import { useSmartBack } from "st/hooks/useSmartBack";
import ProactiveUserReviewErrorsTable from "./ProactiveUserReviewErrorsTable";
import ProactiveUserReviewFilters from "./ProactiveUserReviewFilters";
import ProactiveUserReviewSignalsTable from "./ProactiveUserReviewSignalsTable";
import {
  proactiveUserReviewHref,
  type ProactiveUserReviewTab,
} from "./proactiveUserReviewHref";
import type { ProactiveSignalsListResponse } from "./proactiveSupport.types";

type Props = {
  userId: string;
  tab: ProactiveUserReviewTab;
  workspaceId?: string;
  userName?: string;
  workspaceName?: string;
};

const ProactiveUserReview = ({
  userId,
  tab,
  workspaceId,
  userName,
  workspaceName,
}: Props) => {
  const router = useRouter();
  const goBack = useSmartBack(AllTab.adminProactiveSupportUsers.link);
  const { data } = useListContainer();

  const signalSample = (data as ProactiveSignalsListResponse | undefined)?.data
    ?.items?.[0];
  const displayName = userName || signalSample?.userName || "—";
  const displayWorkspace = workspaceName || signalSample?.workspaceName || "—";

  const query = {
    workspaceId: workspaceId || signalSample?.workspaceId,
    userName: userName || signalSample?.userName,
    workspaceName: workspaceName || signalSample?.workspaceName,
  };

  return (
    <div className="p-16x gap-16x grid">
      <div className="gap-12x flex flex-col sm:flex-row sm:items-start sm:justify-between">
        <Button
          color="ghost"
          className="bg-surface-default w-full sm:order-2 sm:w-auto"
          iconLeft={<IconArrowLeft />}
          onPress={goBack}
        >
          بازگشت
        </Button>
        <div className="gap-4x flex min-w-0 flex-col sm:order-1">
          <h1 className="heading-b5 text-font-default">
            بررسی وضعیت ( {displayName} )
          </h1>
          <p className="body-base text-font-neutral">
            سیگنال‌ها و خطاهای {displayName} - میزکار: {displayWorkspace}
          </p>
        </div>
      </div>

      <RUnderlineTabs
        ariaLabel="سیگنال‌ها و خطاها"
        value={tab}
        onSelectChange={(next) => {
          const nextTab = next === "errors" ? "errors" : "signals";
          if (nextTab === tab) return;
          router.push(proactiveUserReviewHref(userId, nextTab, query));
        }}
        items={[
          { id: "signals", label: "سیگنال‌ها" },
          { id: "errors", label: "خطاها" },
        ]}
      />

      <ProactiveUserReviewFilters />
      {tab === "signals" ? (
        <ProactiveUserReviewSignalsTable />
      ) : (
        <ProactiveUserReviewErrorsTable
          userId={userId}
          workspaceId={workspaceId ?? ""}
        />
      )}
    </div>
  );
};

export default ProactiveUserReview;

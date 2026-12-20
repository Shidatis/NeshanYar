"use client";

import { IconArrowLeft } from "icons";
import { useRouter } from "next/navigation";
import Button from "st/components/Button";
import RUnderlineTabs from "st/components/Tab/RUnderlineTabs";
import { AllTab } from "st/constants/tabular";
import { useSmartBack } from "st/hooks/useSmartBack";
import ProactiveManageFilters from "./ProactiveManageFilters";
import ProactiveManageTable from "./ProactiveManageTable";
import type { ProactiveRuleKind } from "./proactiveSupport.types";

type Props = {
  kind: ProactiveRuleKind;
};

const ProactiveManage = ({ kind }: Props) => {
  const router = useRouter();
  const goBack = useSmartBack(AllTab.adminProactiveSupportDashboard.link);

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
            مدیریت سیگنال‌ها و خطاها
          </h1>
          <p className="body-base text-font-neutral">
            قواعد ایجاد سیگنال و نحوه گروه‌بندی خطاها را مدیریت کنید.
          </p>
        </div>
      </div>

      <RUnderlineTabs
        ariaLabel="سیگنال‌ها و خطاها"
        value={kind}
        onSelectChange={(next) => {
          const nextKind = next === "error" ? "error" : "signal";
          if (nextKind === kind) return;
          router.push(
            `${AllTab.adminProactiveSupportManage.link}?kind=${nextKind}`,
          );
        }}
        items={[
          { id: "signal", label: "سیگنال‌ها" },
          { id: "error", label: "خطاها" },
        ]}
      />

      <ProactiveManageFilters kind={kind} />
      <ProactiveManageTable kind={kind} />
    </div>
  );
};

export default ProactiveManage;

"use client";

import DesignVersions from "@/modules/dashboard/customers/details/components/DesignVersions";
import { IconRulerPen, IconWalletMoney } from "icons";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useMemo } from "react";
import BackButton from "st/components/BackButton";
import Button from "st/components/Button";
import RUnderlineTabs from "st/components/Tab/RUnderlineTabs";
import { AllTab } from "st/constants/tabular";
import { currentPageHref, withReturnTo } from "@/modules/dashboard/returnTo";
import { useSalesOpportunityDetail } from "../useSalesOpportunities";
import CustomerJourney from "./CustomerJourney";
import OpportunityBasicInfoCard from "./OpportunityBasicInfoCard";
import OpportunityDescriptionCard from "./OpportunityDescriptionCard";
import OpportunityProformas, { newProformaHref } from "./OpportunityProformas";
import SalesOpActionsList from "./followUps/SalesOpActionsList";
import type { SalesOpDesign } from "../opportunity.types";
import NotesAttachments from "./NotesAttachments";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";
import { useNotifyPlanLock } from "@/modules/dashboard/subscription/planLockNotice";

const listHref =
  typeof AllTab.Opportunity.link === "string"
    ? AllTab.Opportunity.link
    : "/dashboard/opportunity";

function mapDesigns(designs?: SalesOpDesign[] | null) {
  if (!designs?.length) return [];
  return designs.map((d) => {
    const svgUrl = d.svgUrl?.trim() || "";
    const fileName = svgUrl
      ? svgUrl.split("/").pop()?.split("?")[0] || "design.svg"
      : "design.svg";
    return {
      id: d.id,
      title: d.title || "طرح",
      designedAt: d.designDate || d.createdAt || "",
      fileName,
      imageSrc: svgUrl,
    };
  });
}

const OpportunityDetail = () => {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    detail: opportunity,
    isLoading,
    isError,
  } = useSalesOpportunityDetail(id);
  const tab = searchParams.get("tab") ?? "basic";
  const { canOperate } = usePlanAccess();
  const canWriteCrm = canOperate("crm");
  const canWriteLoans = canOperate("loans");
  const notifyPlanLock = useNotifyPlanLock();

  const designs = useMemo(
    () => mapDesigns(opportunity?.designs),
    [opportunity?.designs],
  );

  const designOptions = useMemo(
    () => designs.map((d) => ({ id: d.id, label: d.title })),
    [designs],
  );

  if (isLoading && !opportunity) {
    return (
      <div className="p-16x gap-16x flex flex-col">
        <p className="body-base text-font-neutral">در حال بارگذاری...</p>
      </div>
    );
  }

  if (isError || !opportunity) {
    return (
      <div className="p-16x gap-16x flex flex-col">
        <p className="body-base">فرصت فروش یافت نشد.</p>
        <BackButton fallbackHref={listHref} />
      </div>
    );
  }

  const customerLabel = opportunity.customerName?.trim() || "—";

  const changeTab = (key: string | number) =>
    router.replace(`?tab=${String(key)}`, { scroll: false });

  const openProformaForm = () => {
    if (!canWriteCrm) {
      notifyPlanLock?.("crm");
      return;
    }
    router.push(newProformaHref(opportunity, currentPageHref()));
  };

  const openLoanForm = () => {
    if (!canWriteLoans) {
      notifyPlanLock?.("loans");
      return;
    }
    if (!opportunity.customerId) return;
    router.push(
      withReturnTo(
        `${AllTab.loans.link}/new?${new URLSearchParams({ customerId: opportunity.customerId })}`,
        currentPageHref(),
      ),
    );
  };

  const openPricing = () => {
    router.push(
      `${AllTab.pricing.link}?${new URLSearchParams({ source: "opportunity", id: opportunity.id })}`,
    );
  };

  const openDesignStudio = () => {
    router.push(
      `${AllTab.design.link}?${new URLSearchParams({ source: "opportunity", id: opportunity.id })}`,
    );
  };

  const headerActions = (
    <>
      <Button
        variant="outlined"
        className="w-full sm:w-auto"
        onPress={openLoanForm}
        planLocked={!canWriteLoans} planFeature="loans" isDisabled={canWriteLoans && (!opportunity.customerId)}
      >
        اعطای وام
      </Button>

      <Button
        variant="outlined"
        color="ghost"
        className="w-full sm:w-auto"
        iconLeft={<IconWalletMoney />}
        onPress={openProformaForm}
        planLocked={!canWriteCrm} planFeature="crm"
      >
        افزودن پیش‌فاکتور
      </Button>
      <Button
        color="secondary"
        className="w-full sm:w-auto"
        onPress={openPricing}
      >
        قیمت‌گذاری
      </Button>
      <Button
        className="w-full sm:w-auto"
        iconLeft={<IconRulerPen />}
        onPress={openDesignStudio}
      >
        طراحی جدید
      </Button>
    </>
  );

  return (
    <>
      <div className="gap-8x p-16x bg-surface-defaultWhite sticky top-0 z-50 flex shadow sm:hidden">
        <Button
          color="secondary"
          className="w-full"
          onPress={openProformaForm}
          planLocked={!canWriteCrm} planFeature="crm"
        >
          افزودن پیش‌فاکتور
        </Button>
        <Button className="w-full" onPress={openDesignStudio}>
          طراحی جدید
        </Button>
      </div>

      <div className="px-16x pt-16x gap-32x mb-16x flex flex-col">
        <div className="gap-16x flex flex-col justify-between lg:flex-row lg:items-start">
          <div className="gap-8x flex flex-col">
            <div className="gap-8x flex items-center">
              <h5 className="heading-b5">{opportunity.title}</h5>
            </div>
            <p className="body-base text-font-neutral">{customerLabel}</p>
          </div>
          <div className="gap-8x flex flex-col sm:hidden">
            <BackButton fallbackHref={listHref} className="w-full" />
            <Button
              variant="outlined"
              color="primary"
              className="w-full"
              onPress={openLoanForm}
              planLocked={!canWriteLoans} planFeature="loans" isDisabled={canWriteLoans && (!opportunity.customerId)}
            >
              اعطای وام
            </Button>
          </div>

          <div className="gap-8x sm:gap-16x hidden flex-wrap items-center sm:flex">
            {headerActions}
            <BackButton fallbackHref={listHref} />
          </div>
        </div>

        <CustomerJourney
          journey={opportunity.journey}
          activeStageId={opportunity.stage}
        />

        <RUnderlineTabs
          ariaLabel="بخش‌های فرصت فروش"
          value={tab}
          onSelectChange={changeTab}
          tabPanelClassName="pt-16x"
          items={[
            {
              id: "basic",
              label: "مشخصات پایه",
              render: (
                <div className="gap-16x grid grid-cols-1 items-start xl:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
                  <OpportunityBasicInfoCard opportunity={opportunity} />
                  <OpportunityDescriptionCard opportunity={opportunity} />
                </div>
              ),
            },
            {
              id: "designs",
              label: "نسخه‌های طراحی",
              render: (
                <DesignVersions
                  designs={designs}
                  opportunityId={opportunity.id}
                />
              ),
            },
            {
              id: "proformas",
              label: "پیش‌فاکتورها",
              render: <OpportunityProformas opportunity={opportunity} />,
            },
            {
              id: "followups",
              label: "اقدامات",
              render: (
                <SalesOpActionsList
                  opportunityId={opportunity.id}
                  designs={designOptions}
                />
              ),
            },
            {
              id: "notes-attachments",
              label: "یادداشت‌ها - پیوست‌ها",
              render: <NotesAttachments opportunityId={opportunity.id} />,
            },
          ]}
        />
      </div>
    </>
  );
};

export default OpportunityDetail;

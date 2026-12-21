import { readPricingDiagnostic } from "./pricingDiagnostic";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { GetApi, SendApi } from "st/constants/api";
import { isAbortError, useApiMutation } from "st/hooks/useApi";
import { useToast } from "st/hooks/useToast";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";
import { useNotifyPlanLock } from "@/modules/dashboard/subscription/planLockNotice";

import { FOLLOW_UP_RETURN_PARAM } from "@/components/modals/FollowUpModal/followUpReturn";
import { proformaDetailHref } from "@/modules/dashboard/opportunity/details/OpportunityProformas";
import { copyReturnTo } from "@/modules/dashboard/returnTo";
import { AllTab } from "st/constants/tabular";
import { buildPricingPayload } from "./Pricing.payload";
import type { PricingConfigData, PricingFormValues } from "./PricingForm.types";
import {
  omitUpdateSaveFields,
  resolvePricingSubmitMode,
  runPricingSubmit,
  type PricingCalculationPayload,
  type ProformaItemUpdateBody,
} from "./PricingSubmit";
import type { PricingResultResponse } from "./result/PricingResult.types";

type PricingSource = "project" | "opportunity" | "performa";

function getRedirectRoute(source: PricingSource, id: string): string {
  switch (source) {
    case "project":
      return `/dashboard/projects/${id}`; // adjust to your actual route
    case "opportunity":
      return `/dashboard/opportunity/${id}?tab=proformas`;
    case "performa": {
      const current = new URLSearchParams(window.location.search);
      const params = new URLSearchParams({ id });
      if (current.get(FOLLOW_UP_RETURN_PARAM) === "1") {
        params.set(FOLLOW_UP_RETURN_PARAM, "1");
      }
      copyReturnTo(current, params);
      return `/dashboard/performa-invoices/form?${params}`;
    }
    default: {
      const _exhaustive: never = source;
      throw new Error(`Unhandled redirect source: ${_exhaustive}`);
    }
  }
}

/**
 * ارسال فرم: محاسبه قیمت و در صورت وجود itemId، PATCH آیتم پیش‌فاکتور
 * با شناسه محاسبه جدید. redirect فقط پس از موفقیت کل جریان.
 */
export const usePricingSubmit = ({
  source,
  proformaId,
  itemId,
  currentConfig,
  salesOpportunityId,
  onDocumentLimit,
}: {
  source?: PricingSource;
  proformaId?: string | null;
  itemId?: string | null;
  currentConfig: PricingConfigData | null;
  salesOpportunityId?: string | null;
  onDocumentLimit?: () => void;
}) => {
  const router = useRouter();
  const { showToast } = useToast();
  const { canOperate } = usePlanAccess();
  const canWritePricing = canOperate("pricing");
  const notifyPlanLock = useNotifyPlanLock();

  const mode = resolvePricingSubmitMode({
    source,
    proformaId,
    itemId,
    salesOpportunityId,
  });
  const submitBlockReason = mode.kind === "invalid" ? mode.reason : null;

  // فقط محاسبه؛ redirect پس از پایان کل جریان انجام می‌شود
  const calculateMutation = useApiMutation<
    PricingResultResponse,
    PricingCalculationPayload
  >({
    url: SendApi.calculatePrice,
    successMessage: "قیمت محاسبه شد",
    successVariant: "info",
    method: "POST",
    invalidateQueries: [GetApi.proformas.key, GetApi.proforma.key(proformaId)],
    hasErrorToast: false,
  });

  // ویرایش آیتم موجود پیش‌فاکتور: PATCH /proformas/{id}/items/{itemId}
  const updateItemMutation = useApiMutation<unknown, ProformaItemUpdateBody>({
    url: "",
    method: "PATCH",
    successMessage: "آیتم پیش‌فاکتور به‌روزرسانی شد",
    invalidateQueries: [GetApi.proformas.key, GetApi.proforma.key(proformaId)],
  });

  // جلوگیری از ارسال دوباره تا پایان هر دو مرحله یا خطا
  const [diagnostic, setDiagnostic] = useState<ReturnType<typeof readPricingDiagnostic>>(null);
  const submittingRef = useRef(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isPending =
    isSubmitting || calculateMutation.isPending || updateItemMutation.isPending;

  const onSubmit = async (values: PricingFormValues) => {
    if (!canWritePricing) {
      notifyPlanLock?.("pricing");
      return;
    }
    if (submittingRef.current) return;

    if (mode.kind === "invalid") {
      showToast({ type: "error", content: mode.reason, duration: 3000 });
      return;
    }

    if (!currentConfig) {
      console.error("تنظیمات قیمت‌گذاری دریافت نشده است.");
      return;
    }

    const opportunityId = salesOpportunityId?.trim() || null;

    let payload: PricingCalculationPayload;

    try {
      const built = buildPricingPayload(values, currentConfig, {
        source: source ?? (opportunityId ? "opportunity" : undefined),
        id: source === "performa" ? proformaId : opportunityId ?? proformaId,
        salesOpportunityId: opportunityId,
      });
      // ایجاد: payload کامل؛ ویرایش آیتم (itemId): saveTarget=calculate بدون proformaId
      payload = mode.kind === "update" ? omitUpdateSaveFields(built) : built;
      console.log("payload", payload);
    } catch (error) {
      showToast({
        type: "error",
        content: (error as Error).message,
        duration: 3000,
      });
      return;
    }

    setDiagnostic(null);
    submittingRef.current = true;
    setIsSubmitting(true);

    try {
      const result = await runPricingSubmit({
        mode,
        payload,
        calculate: async (body) => {
          try {
            return await calculateMutation.mutateAsync({
              url: SendApi.calculatePrice,
              body,
            });
          } catch (error) {
            if ((error as { status?: number })?.status === 403) {
              throw Object.assign(error as Error, {
                kind: "document-limit",
              });
            }
            throw Object.assign(error as Error, {
              kind: "calculate-error",
            });
          }
        },
        updateItem: (targetProformaId, targetItemId, body) =>
          updateItemMutation.mutateAsync({
            url: SendApi.updateProformasPriceCalculation(
              targetProformaId,
              targetItemId,
            ),
            body,
          }),
      });

      if (source === "performa" && proformaId) {
        router.push(getRedirectRoute(source, proformaId));
      } else if (result.proformaId && opportunityId) {
        // مثل دکمه «مشاهده»؛ بازگشت → تب پیش‌فاکتورهای فرصت
        const opportunityProformasHref = `${AllTab.opportunityDetail.link(opportunityId)}?tab=proformas`;
        router.push(
          proformaDetailHref(result.proformaId, opportunityProformasHref),
        );
      } else if (opportunityId) {
        router.push(
          `${AllTab.opportunityDetail.link(opportunityId)}?tab=proformas`,
        );
      } else if (result.proformaId) {
        // بدون فرصت: جزئیات پیش‌فاکتور؛ بازگشت → لیست پیش‌فاکتورها
        router.push(
          proformaDetailHref(
            result.proformaId,
            AllTab.performaInvoices.link,
          ),
        );
      } else {
        router.push(AllTab.performaInvoices.link);
      }
    } catch (error) {
      if ((error as { kind?: string })?.kind === "document-limit") {
        onDocumentLimit?.();
      } else {
        setDiagnostic(readPricingDiagnostic(error));
        const kind = (error as { kind?: string })?.kind;
        // خطای محاسبه toast پیش‌فرض ندارد؛ PATCH آیتم هنوز toast خودش را دارد
        if (kind === "calculate-error" && !isAbortError(error)) {
          const message = (error as Error)?.message;
          if (message) {
            showToast({
              type: "error",
              content: message,
              duration: 3000,
            });
          }
        }
        if (kind === "missing-calculation-id") {
          showToast({
            type: "error",
            content: (error as Error).message,
            duration: 3000,
          });
        }
      }

      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return { onSubmit, isPending, submitBlockReason, diagnostic, dismissDiagnostic: () => setDiagnostic(null) };
};

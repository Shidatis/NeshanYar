import type { buildPricingPayload } from "./Pricing.payload";
import type { PricingResultResponse } from "./result/PricingResult.types";

type PricingBuiltPayload = ReturnType<typeof buildPricingPayload>;

// ویرایش آیتم (itemId): فقط محاسبه؛ بدون اتصال دوباره به پیش‌فاکتور
export type PricingCalculationPayload = Omit<
  PricingBuiltPayload,
  "saveTarget" | "proformaId"
> &
  Partial<Pick<PricingBuiltPayload, "saveTarget" | "proformaId">>;

/**
 * درخواست محاسبه در حالت ویرایش آیتم:
 * saveTarget = "calculate" و proformaId حذف می‌شود تا پیش‌فاکتور جدید صادر نشود.
 * مسیر ایجاد بدون تغییر است.
 */
export const omitUpdateSaveFields = (
  payload: PricingCalculationPayload,
): PricingCalculationPayload => {
  const body = { ...payload };
  body.saveTarget = "calculate";
  delete body.proformaId;
  return body;
};

// بدنه PATCH آیتم پیش‌فاکتور؛ فقط فیلدهای ارسال‌شده تغییر می‌کنند
export type ProformaItemUpdateBody = {
  priceCalculationId: string;
};

export type PricingSubmitMode =
  | { kind: "create" }
  | { kind: "update"; proformaId: string; itemId: string }
  | { kind: "invalid"; reason: string };

const clean = (value: string | null | undefined): string | null => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
};

/**
 * ساخت پیش‌فاکتور جدید (بدون proforma موجود) به فرصت فروش نیاز دارد.
 * ورود از پیش‌فاکتور موجود (`source=performa`) بدون فرصت هم مجاز است.
 * itemId دارای مقدار: ویرایش آیتم موجود؛ شناسه پیش‌فاکتور الزامی است.
 */
export const resolvePricingSubmitMode = ({
  source,
  proformaId,
  itemId,
  salesOpportunityId,
}: {
  source?: string | null;
  proformaId?: string | null;
  salesOpportunityId?: string | null;
  itemId?: string | null;
}): PricingSubmitMode => {
  const item = clean(itemId);

  const proforma = clean(proformaId);

  if ((item || source === "performa") && (source !== "performa" || !proforma)) {
    return {
      kind: "invalid",
      reason: "شناسه پیش‌فاکتور برای ویرایش آیتم مشخص نیست.",
    };
  }

  const fromExistingProforma = source === "performa" && !!proforma;

  if (
    source !== "project" &&
    !fromExistingProforma &&
    !clean(salesOpportunityId)
  ) {
    return {
      kind: "invalid",
      reason: "برای ثبت در پیش‌فاکتور، ابتدا یک فرصت فروش انتخاب کنید.",
    };
  }

  return item && proforma
    ? { kind: "update", proformaId: proforma, itemId: item }
    : { kind: "create" };
};

export class MissingCalculationIdError extends Error {
  readonly kind = "missing-calculation-id";

  constructor() {
    super(
      "شناسه محاسبه جدید از پاسخ دریافت نشد؛ آیتم پیش‌فاکتور به‌روزرسانی نشد.",
    );
  }
}

/**
 * ابتدا محاسبه؛ در حالت ویرایش سپس PATCH آیتم با شناسه محاسبه جدید.
 * خطای هر مرحله reject می‌شود و مرحله بعد اجرا نمی‌شود. تلاش مجدد خودکار ندارد.
 */
export const runPricingSubmit = async ({
  mode,
  payload,
  calculate,
  updateItem,
}: {
  mode: Exclude<PricingSubmitMode, { kind: "invalid" }>;
  payload: PricingCalculationPayload;
  calculate: (
    payload: PricingCalculationPayload,
  ) => Promise<PricingResultResponse>;
  updateItem: (
    proformaId: string,
    itemId: string,
    body: ProformaItemUpdateBody,
  ) => Promise<unknown>;
}): Promise<{ calculationId: string | null }> => {
  const response = await calculate(payload);
  const newId = clean(response?.data?.id ?? null);

  if (mode.kind === "create") {
    return { calculationId: newId };
  }

  if (!newId) {
    throw new MissingCalculationIdError();
  }

  await updateItem(mode.proformaId, mode.itemId, {
    priceCalculationId: newId,
  });

  return { calculationId: newId };
};

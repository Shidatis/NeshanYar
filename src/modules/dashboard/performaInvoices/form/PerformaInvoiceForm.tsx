"use client";
import dynamic from "next/dynamic";
import CustomDatePicker from "st/components/Form/DatePicker/CustomDatePicker";
import { useRouter, useSearchParams } from "next/navigation";
import {
  unwrapSalesOpDetail,
  unwrapSalesOpList,
  type SalesOpDetailResponse,
  type SalesOpListResponse,
} from "@/modules/dashboard/opportunity/opportunity.types";
import { useDesignSalesOp } from "@/modules/dashboard/opportunity/useSalesOpportunities";
import { getFileAddressDisplay } from "@/modules/dashboard/pricing/form/components/fileAddressDisplay";
import { IconAdd, IconUserPlus } from "icons";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useForm, useWatch } from "react-hook-form";
import Button from "st/components/Button";
import Combobox, {
  type ComboOption,
} from "st/components/Form/Combobox/Combobox";
import ComboboxData from "st/components/Form/ComboboxData";
import { useModalRef } from "st/hooks/ModalRef";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextAreaInput from "st/components/Form/TextAreaInput";
import TextInput from "st/components/Form/TextInput";
import { GetApi, SendApi } from "st/constants/api";
import { useApiMutation, useApiQuery } from "st/hooks/useApi";
import { useToast } from "st/hooks/useToast";
import {
  unwrapProformaDetail,
  type ProformaDetail,
  type ProformaDetailResponse,
} from "../proforma.types";
import {
  FOLLOW_UP_RETURN_PARAM,
  hrefWithFollowUpReturn,
  readFollowUpReturn,
} from "@/components/modals/FollowUpModal/followUpReturn";
import { readProformaItemPricing } from "@/modules/dashboard/pricing/form/result/toPricingResultView";
import PerformaInvoiceItemsTable, {
  type PerformaInvoiceItem,
} from "./PerformaInvoiceItemsTable";
import { formatNumber, normalizeDigits } from "st/utils/parser";
import { getTodayYmd } from "st/utils/utils";
import { useUserStore } from "st/store/user";
import BackButton from "st/components/BackButton";
import { AllTab } from "st/constants/tabular";
import {
  RETURN_TO_PARAM,
  copyReturnTo,
  readReturnTo,
} from "@/modules/dashboard/returnTo";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";
import { useNotifyPlanLock } from "@/modules/dashboard/subscription/planLockNotice";
import { api } from "st/lib/api";

const AddCustomerModal = dynamic(
  () => import("@/components/modals/AddCustomerModal"),
  {
    ssr: false,
  },
);

const AddSaleChanceModal = dynamic(
  () => import("@/components/modals/AddSaleChanceModal"),
  {
    ssr: false,
  },
);
type PerformaInvoiceFormValues = {
  customer?: ComboOption | null;
  saleOp?: ComboOption | null;
  items: PerformaInvoiceItem[];
  discountToman?: string;
  date?: string;
  paymentTerm?: ComboOption | null;
  description?: string;
};

type CreateProformaItemBody = {
  id?: string;
  kind: "supply" | "service" | "product";
  title: string;
  quantity: number;
  supplyId?: string;
  serviceId?: string;
  priceCalculationId?: string;
};

type CreateProformaBody = {
  customerId?: string;
  salesOpportunityId?: string;
  title?: string;
  validUntil?: string;
  paymentTerm?: string;
  discountToman?: number;
  description?: string;
  items: CreateProformaItemBody[];
};

const toman = (value: number) => `${formatNumber(value)} تومان`;

/** مبلغ تومان از ورودی عددی فرم (بدون درصد). */
const parseTomanInput = (value: unknown) => {
  if (value == null || value === "") return 0;
  const parsed = Number(normalizeDigits(String(value)));
  if (!Number.isFinite(parsed) || parsed < 0) return 0;
  return parsed;
};

const toItemBody = (
  item: PerformaInvoiceItem,
): CreateProformaItemBody | null => {
  if (!item.product) return null;
  const base = {
    ...(item.itemId ? { id: item.itemId } : {}),
    title: item.product.label,
    quantity: Number(item.count) || 1,
  };
  if (item.priceCalculationId)
    return {
      ...base,
      kind: "product",
      priceCalculationId: item.priceCalculationId,
    };
  if (item.productType?.id === "supplies" || item.supplyId)
    return {
      ...base,
      kind: "supply",
      supplyId: item.supplyId ?? String(item.product.id),
    };
  if (item.productType?.id === "services" || item.serviceId)
    return {
      ...base,
      kind: "service",
      serviceId: item.serviceId ?? String(item.product.id),
    };
  return null;
};

const toCreateBody = (
  values: PerformaInvoiceFormValues,
  titleOverride?: string,
): CreateProformaBody => {
  const description = values.description?.trim();
  const title = titleOverride ?? values.saleOp?.label;
  const items = values.items
    .map(toItemBody)
    .filter((item): item is CreateProformaItemBody => item !== null);
  return {
    ...(values.customer?.id != null
      ? { customerId: String(values.customer.id) }
      : {}),
    ...(values.saleOp?.id != null
      ? { salesOpportunityId: String(values.saleOp.id) }
      : {}),
    ...(title ? { title } : {}),
    ...(values.date ? { validUntil: values.date.slice(0, 10) } : {}),
    ...(values.paymentTerm?.id != null
      ? { paymentTerm: String(values.paymentTerm.id) }
      : {}),
    ...(values.discountToman?.trim()
      ? { discountToman: parseTomanInput(values.discountToman) }
      : {}),
    ...(description ? { description } : {}),
    items,
  };
};

export const toSalesOpOptions = (
  response?: SalesOpListResponse,
): ComboOption[] =>
  (unwrapSalesOpList(response)?.columns ?? []).flatMap((column) =>
    (column.items ?? []).map((item) => ({
      ...item,
      id: item.id,
      label: item.title,
    })),
  );

const toFormValues = (d: ProformaDetail): PerformaInvoiceFormValues => ({
  ...(d.customer
    ? { customer: { id: d.customer.id, label: d.customer.fullName } }
    : {}),
  ...(d.opportunity
    ? { saleOp: { id: d.opportunity.id, label: d.opportunity.title } }
    : {}),
  ...(d.validUntil ? { date: d.validUntil.slice(0, 10) } : {}),
  ...(d.paymentTerm
    ? { paymentTerm: { id: d.paymentTerm.key, label: d.paymentTerm.label } }
    : {}),
  ...(d.discountToman != null && d.discountToman !== 0
    ? { discountToman: String(d.discountToman) }
    : {}),
  ...(typeof d.description === "string" ? { description: d.description } : {}),
  items: (d.items ?? []).map((item) => {
    const supplyId = item.supplyId ?? undefined;
    const serviceId = item.serviceId ?? undefined;
    const isProduct =
      item.kind === "product" || Boolean(item.priceCalculationId);
    return {
      itemId: item.id,
      productType: isProduct
        ? { id: "product", label: "محصول" }
        : supplyId
          ? { id: "supplies", label: "ملزومات" }
          : serviceId
            ? { id: "services", label: "خدمات" }
            : null,
      product: {
        id: supplyId ?? serviceId ?? item.id,
        label: item.title,
        feeToman: item.unitPriceToman,
        ...(typeof item.minimumQuantity === "number"
          ? { minimumQuantity: item.minimumQuantity }
          : {}),
      },
      count: item.quantity,
      unitPrice: item.unitPriceToman,
      supplyId,
      serviceId,
      ...readProformaItemPricing(item),
    };
  }),
});

const todayDate = () => getTodayYmd();

const PINNED_FOOTER_ID = "dashboard-pinned-footer";

const DIRTY_FIELD_CLASS = "bg-surface-brandSubtle";

const payloadKey = (values?: Partial<PerformaInvoiceFormValues>) =>
  JSON.stringify(
    toCreateBody(
      { ...values, items: values?.items ?? [] } as PerformaInvoiceFormValues,
      "",
    ),
  );

const textKey = (value?: string) => String(value ?? "").trim();
const optionKey = (value?: { id?: unknown } | null) => String(value?.id ?? "");
const dateKey = (value?: string) => String(value ?? "").slice(0, 10);

const fileAddressOf = (item: PerformaInvoiceItem) => {
  const input = item.calculationInput;
  if (!input || typeof input !== "object" || Array.isArray(input)) return "";
  const value = (input as { fileAddress?: unknown }).fileAddress;
  return typeof value === "string" ? value.trim() : "";
};

const designTitleOf = (item: PerformaInvoiceItem, fileAddress: string) => {
  const itemTitle = item.product?.label?.trim();
  if (itemTitle) return itemTitle;
  return getFileAddressDisplay(fileAddress)?.fileName?.trim() || "طرح";
};

const FirstOptionCombobox = (props: React.ComponentProps<typeof Combobox>) => {
  const { items, value, onChange } = props;
  const pickedRef = useRef(false);
  useEffect(() => {
    if (pickedRef.current || value || !items?.length) return;
    pickedRef.current = true;
    onChange?.(items[0]);
  }, [items, value, onChange]);
  return <Combobox {...props} />;
};

const prefillFromUrl = (params: URLSearchParams): PerformaInvoiceFormValues => {
  const customerId = params.get("customerId");
  const opportunityId = params.get("opportunityId");
  return {
    ...(customerId
      ? {
          customer: { id: customerId, label: params.get("customerName") ?? "" },
        }
      : {}),
    ...(opportunityId
      ? {
          saleOp: {
            id: opportunityId,
            label: params.get("opportunityTitle") ?? "",
          },
        }
      : {}),
    date: todayDate(),
    items: [],
  };
};

const PerformaInvoiceForm = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { canOperate } = usePlanAccess();
  const canWriteCrm = canOperate("crm");
  const canWriteDesign = canOperate("design");
  const notifyPlanLock = useNotifyPlanLock();
  const attachDesignsRef = useRef(false);
  const { showToast } = useToast();
  const methods = useForm<PerformaInvoiceFormValues>({
    defaultValues: prefillFromUrl(searchParams),
  });
  const workspaceName = useUserStore(
    (state) => state.user?.activeWorkspace?.name ?? "",
  );
  const addCustomerRef = useModalRef();
  const addSaleOpRef = useModalRef();
  const customer = useWatch({ control: methods.control, name: "customer" });
  const customerId = customer?.id != null ? String(customer.id) : "";
  const items = useWatch({ control: methods.control, name: "items" }) ?? [];
  const discountTomanValue = useWatch({
    control: methods.control,
    name: "discountToman",
  });
  const itemsTotal = items.reduce(
    (sum, item) =>
      sum + (Number(item?.count) || 0) * (Number(item?.unitPrice) || 0),
    0,
  );
  // مبلغ تخفیف همان تومان واردشده است؛ دیگر درصد نیست.
  const discountAmount = Math.min(
    itemsTotal,
    parseTomanInput(discountTomanValue),
  );
  const finalAmount = itemsTotal - discountAmount;

  const proformaId = searchParams.get("id") ?? "";
  const isEdit = Boolean(proformaId);

  const {
    data: detailData,
    isLoading: isDetailLoading,
    isFetchedAfterMount: isDetailFresh,
  } = useApiQuery<ProformaDetailResponse>({
    url: proformaId ? GetApi.proforma.url(proformaId) : "",
    queryKey: proformaId ? GetApi.proforma.key(proformaId) : ["/proformas"],
    queryOptions: { enabled: isEdit, refetchOnMount: "always" },
    hasToast: false,
  });
  const detail = unwrapProformaDetail(detailData);

  const resetForIdRef = useRef<string>("");
  useEffect(() => {
    if (!detail || !isDetailFresh || resetForIdRef.current === detail.id)
      return;
    resetForIdRef.current = detail.id;
    methods.reset(toFormValues(detail));
  }, [detail, isDetailFresh, methods]);

  const formValues = useWatch({ control: methods.control });
  const defaultValues = methods.formState.defaultValues;
  const hasChanges =
    isEdit &&
    Boolean(detail) &&
    payloadKey(formValues as Partial<PerformaInvoiceFormValues>) !==
      payloadKey(defaultValues as Partial<PerformaInvoiceFormValues>);
  const dirtyClass = (changed: boolean) =>
    isEdit && changed ? DIRTY_FIELD_CLASS : undefined;

  const [pinnedFooterEl, setPinnedFooterEl] = useState<HTMLElement | null>(
    null,
  );
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPinnedFooterEl(document.getElementById(PINNED_FOOTER_ID));
  }, []);
  const pinSubmit = isEdit && Boolean(pinnedFooterEl);
  const submitAnchorRef = useRef<HTMLSpanElement>(null);

  const createMutation = useApiMutation<unknown, CreateProformaBody>({
    url: SendApi.proformas,
    invalidateQueries: [GetApi.proformas.key],
    successMessage: "پیش‌فاکتور با موفقیت ثبت شد",
  });

  const editMutation = useApiMutation<unknown, CreateProformaBody>({
    url: SendApi.editProforma(proformaId),
    method: "PATCH",
    invalidateQueries: [
      GetApi.proformas.key,
      ...(proformaId ? [GetApi.proforma.key(proformaId)] : []),
    ],
    successMessage: "پیش‌فاکتور با موفقیت ویرایش شد",
  });

  const { mutateAsync: addOpportunityDesign } = useDesignSalesOp();

  const attachDesignsToOpportunity = async (opportunityId: string) => {
    if (!isEdit || !opportunityId || attachDesignsRef.current) return;

    const designs = (methods.getValues("items") ?? []).flatMap((item) => {
      const fileAddress = fileAddressOf(item);
      if (!fileAddress) return [];
      return [{ fileAddress, title: designTitleOf(item, fileAddress) }];
    });
    const uniqueDesigns = designs.filter(
      (design, index) =>
        designs.findIndex((item) => item.fileAddress === design.fileAddress) ===
        index,
    );
    if (!uniqueDesigns.length) return;

    if (!canWriteDesign) {
      notifyPlanLock?.("design");
      return;
    }

    attachDesignsRef.current = true;
    try {
      let detailResponse: SalesOpDetailResponse;
      try {
        detailResponse = await api<SalesOpDetailResponse>(
          GetApi.salesOpDetail.url(opportunityId),
        );
      } catch (error) {
        showToast({
          type: "error",
          content:
            error instanceof Error
              ? error.message
              : "خطا در دریافت طرح‌های فرصت فروش",
          hasCopy: false,
          duration: 2000,
        });
        return;
      }

      const existingUrls = new Set(
        (unwrapSalesOpDetail(detailResponse)?.designs ?? [])
          .map((design) => design.svgUrl?.trim())
          .filter((url): url is string => Boolean(url)),
      );

      for (const design of uniqueDesigns) {
        if (existingUrls.has(design.fileAddress)) continue;
        await addOpportunityDesign({
          url: SendApi.designSalesOp(opportunityId),
          body: {
            title: design.title,
            designDate: getTodayYmd(),
            svgUrl: design.fileAddress,
          },
        });
        existingUrls.add(design.fileAddress);
      }
    } catch {
      /* toast from useApiMutation */
    } finally {
      attachDesignsRef.current = false;
    }
  };

  const isPending = createMutation.isPending || editMutation.isPending;

  const savedIdOf = (res: unknown) => {
    const r = res as { id?: string; data?: { id?: string } } | null;
    return r?.data?.id ?? r?.id ?? "";
  };

  const saveProforma = async (values: PerformaInvoiceFormValues) => {
    if (isEdit) {
      await editMutation.mutateAsync({
        url: SendApi.editProforma(proformaId),
        body: toCreateBody(values, detail?.title),
      });
      // Saved values become the new clean baseline
      methods.reset(values);
      return proformaId;
    }
    const res = await createMutation.mutateAsync({
      url: SendApi.proformas,
      body: toCreateBody(values),
    });
    return savedIdOf(res);
  };

  const returnTo = readReturnTo(searchParams.get(RETURN_TO_PARAM));
  const afterSaveHref = returnTo ?? AllTab.performaInvoices.link;

  const keepNavigation = (params: URLSearchParams) => {
    if (searchParams.get(FOLLOW_UP_RETURN_PARAM) === "1") {
      params.set(FOLLOW_UP_RETURN_PARAM, "1");
    }
    copyReturnTo(searchParams, params);
  };

  const handleSubmit = async (values: PerformaInvoiceFormValues) => {
    if (isPending) return;
    const returnHref =
      searchParams.get(FOLLOW_UP_RETURN_PARAM) === "1"
        ? readFollowUpReturn()?.href
        : null;
    const opportunityId =
      values.saleOp?.id != null ? String(values.saleOp.id) : "";
    try {
      await saveProforma(values);
      if (returnHref) {
        router.push(hrefWithFollowUpReturn(returnHref));
        return;
      }
      // فرصت انتخاب شده: همیشه تب پیش‌فاکتورهای همان فرصت، حتی با returnTo
      if (opportunityId) {
        router.push(
          `${AllTab.opportunityDetail.link(opportunityId)}?tab=proformas`,
        );
        return;
      }
      router.push(afterSaveHref);
    } catch {
      /* toast from useApiMutation */
    }
  };

  const [isSavingForPricing, setIsSavingForPricing] = useState(false);

  const goToPricing = async () => {
    if (isPending || isSavingForPricing) return;
    const isValid = await methods.trigger();
    if (!isValid) return;
    const values = methods.getValues();
    setIsSavingForPricing(true);
    try {
      const savedId = await saveProforma(values);
      if (!savedId) return;
      const pricingParams = new URLSearchParams({
        source: "performa",
        id: savedId,
      });
      keepNavigation(pricingParams);
      const pricingHref = `/dashboard/pricing?${pricingParams}`;
      if (isEdit) {
        router.push(pricingHref);
        return;
      }
      const formParams = new URLSearchParams({ id: savedId });
      keepNavigation(formParams);
      router.replace(`${AllTab.performaInvoicesForm.link}?${formParams}`);
      setTimeout(() => router.push(pricingHref), 150);
    } catch {
      /* toast from useApiMutation */
    } finally {
      setIsSavingForPricing(false);
    }
  };

  if (isEdit && ((isDetailLoading && !detail) || !isDetailFresh)) {
    return (
      <div className="p-16x">
        <p className="body-base text-font-neutral">در حال بارگذاری...</p>
      </div>
    );
  }

  return (
    <>
      <RForm
        methods={methods}
        onSubmit={handleSubmit}
        className="gap-16x px-16x mt-16x grid grid-cols-1 sm:grid-cols-2 md:mt-0"
      >
        <span ref={submitAnchorRef} hidden />
        {!pinSubmit && (
          <div className="bg-surface-defaultWhite p-16x -mx-16x -mt-16x sticky top-0 z-50 shadow-sm sm:hidden">
            <Button
              type="submit"
              className="w-full"
              isPending={isPending}
              planLocked={!canWriteCrm} planFeature="crm"
            >
              {isEdit ? "ویرایش پیش‌فاکتور" : "افزودن پیش‌فاکتور"}
            </Button>
          </div>
        )}
        <div className="flex justify-between sm:col-span-2 ">
          <div className="gap-2x flex flex-col">
            <h6 className="heading-b6">
              {isEdit ? "ویرایش پیش‌فاکتور" : "ایجاد پیش‌فاکتور"}
            </h6>
            <span className="body-base text-font-neutral">{workspaceName}</span>
          </div>
          <BackButton fallbackHref={afterSaveHref} />
        </div>
        <ComboboxData
          url={GetApi.customers.url}
          queryKey={GetApi.customers.key}
          datakey="data.items"
          label="fullName"
          hasPagination
          searchKey="name"
        >
          <RField
            name="customer"
            Component={Combobox}
            label="انتخاب مشتری"
            placeholder="مشتری را انتخاب کنید"
            canSearch
            emptyAction={{
              title: "مشتری پیدا نشد!",
              description: "برای افزودن مشتری، روی دکمه + کلیک کنید.",
              icon: <IconUserPlus width={16} height={16} />,
              tooltip: "افزودن مشتری",
              onAction: () => addCustomerRef.current.open(),
            }}
            onChange={() => methods.setValue("saleOp", null)}
            size="sm"
            groupClassName={dirtyClass(
              optionKey(formValues.customer) !==
                optionKey(defaultValues?.customer),
            )}
          />
        </ComboboxData>
        <ComboboxData
          url={GetApi.salesOp.url}
          queryKey={[...GetApi.salesOp.key, "performa-invoice-options"]}
          params={{ customerId }}
          fetchFirst={!!customerId}
          transformData={toSalesOpOptions}
        >
          <RField
            name="saleOp"
            Component={Combobox}
            label="فرصت فروش"
            placeholder={
              customerId
                ? "فرصت فروش را انتخاب کنید"
                : "ابتدا مشتری را انتخاب کنید"
            }
            isDisabled={!customerId}
            groupClassName={dirtyClass(
              optionKey(formValues.saleOp) !== optionKey(defaultValues?.saleOp),
            )}
            canSearch
            emptyAction={{
              title: "فرصت فروشی پیدا نشد!",
              description: "برای افزودن فرصت فروش، روی دکمه + کلیک کنید.",
              icon: <IconAdd />,
              tooltip: "افزودن فرصت فروش",
              onAction: () => addSaleOpRef.current.open(),
            }}
            onChange={(value) => {
              const opportunityId =
                value && typeof value === "object" && "id" in value
                  ? String(value.id)
                  : "";
              if (opportunityId) void attachDesignsToOpportunity(opportunityId);
            }}
            size="sm"
          />
        </ComboboxData>
        <RField
          name="date"
          Component={CustomDatePicker}
          label="تاریخ اعتبار پیش‌فاکتور"
          size="sm"
          groupClassName={dirtyClass(
            dateKey(formValues.date) !== dateKey(defaultValues?.date),
          )}
        />
        <ComboboxData
          url={GetApi.proformaPaymentTerms.url}
          queryKey={GetApi.proformaPaymentTerms.key}
          datakey="data.items"
          id="key"
          fetchFirst
        >
          <RField
            name="paymentTerm"
            label="شرایط پرداخت"
            // Create mode defaults to the first term; edit keeps the loaded one
            Component={isEdit ? Combobox : FirstOptionCombobox}
            size="sm"
            groupClassName={dirtyClass(
              optionKey(formValues.paymentTerm) !==
                optionKey(defaultValues?.paymentTerm),
            )}
          />
        </ComboboxData>
        <div className="gap-12x flex flex-col sm:col-span-2  ">
          <h6 className="heading-6">اقلام پیش‌فاکتور</h6>
          <PerformaInvoiceItemsTable
            pricingButton={
              <Button
                color="secondary"
                className="w-full sm:w-auto"
                onPress={goToPricing}
                isPending={isSavingForPricing}
                planLocked={!canWriteCrm} planFeature="crm"
              >
                قیمت‌گذاری محصول
              </Button>
            }
          />
        </div>
        <div className="gap-16x flex flex-col sm:col-span-2">
          <div className="border-border-subtle bg-surface-default rounded-8r border">
            <div className="p-8x flex justify-between">
              <span className="text-font-neutral heading-6">جمع اقلام</span>
              <span className="body-base">{toman(itemsTotal)}</span>
            </div>
            <div className="p-8x flex justify-between">
              <span className="text-font-neutral heading-6">تخفیف</span>
              <span className="body-base">{toman(discountAmount)}</span>
            </div>
            <div className="p-8x border-border-default flex justify-between border-t border-dashed">
              <span className="text-font-neutral heading-b6">مبلغ نهایی</span>
              <span className="body-base">{toman(finalAmount)}</span>
            </div>
          </div>
          <RField
            name="discountToman"
            label="تخفیف"
            placeholder="مبلغ تخفیف را به تومان وارد کنید."
            Component={TextInput}
            number
            hasSeparator
            size="sm"
            Left={
              <span className="body-base text-font-neutral shrink-0">تومان</span>
            }
            groupClassName={dirtyClass(
              textKey(formValues.discountToman) !==
                textKey(defaultValues?.discountToman),
            )}
          />
        </div>
        <RField
          name="description"
          label="توضیح کوتاه ( اختیاری )"
          placeholder="هرگونه توضیح اضافه در ارتباط با این فرصت فروش را اینجا وارد کنید."
          Component={TextAreaInput}
          className="mb-8x sm:col-span-2 sm:mb-0"
          groupClassName={dirtyClass(
            textKey(formValues.description) !==
              textKey(defaultValues?.description),
          )}
        />
        {!pinSubmit && (
          <div className="col-span-2 hidden justify-end sm:flex ">
            <Button
              type="submit"
              isPending={isPending}
              planLocked={!canWriteCrm} planFeature="crm"
            >
              {isEdit ? "ویرایش پیش‌فاکتور" : "افزودن پیش‌فاکتور"}
            </Button>
          </div>
        )}
      </RForm>
      {pinSubmit &&
        pinnedFooterEl &&
        createPortal(
          <div className="bg-surface-defaultWhite border-border-subtle py-12x gap-8x flex justify-end border-t">
            <Button
              type="button"
              color="secondary"
              className="w-full sm:w-auto"
              isDisabled={!hasChanges || isPending}
              onPress={() => methods.reset()}
            >
              لغو تغییرات
            </Button>
            <Button
              className="w-full sm:w-auto"
              isPending={isPending}
              planLocked={!canWriteCrm} planFeature="crm" isDisabled={canWriteCrm && (!hasChanges)}
              onPress={() =>
                submitAnchorRef.current?.closest("form")?.requestSubmit()
              }
            >
              ویرایش پیش‌فاکتور
            </Button>
          </div>,
          pinnedFooterEl,
        )}
      <AddCustomerModal
        ref={addCustomerRef}
        onCreated={(customer) => {
          methods.setValue("customer", customer, {
            shouldDirty: true,
            shouldValidate: true,
          });
          methods.setValue("saleOp", null, { shouldDirty: true });
        }}
      />
      <AddSaleChanceModal
        ref={addSaleOpRef}
        customerId={customerId}
        customerName={customer?.label}
        onCreated={(opportunity) => {
          methods.setValue("saleOp", opportunity, {
            shouldDirty: true,
            shouldValidate: true,
          });
          const opportunityId =
            opportunity?.id != null ? String(opportunity.id) : "";
          if (opportunityId) void attachDesignsToOpportunity(opportunityId);
        }}
      />
    </>
  );
};

export default PerformaInvoiceForm;

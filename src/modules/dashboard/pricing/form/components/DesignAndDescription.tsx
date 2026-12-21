"use client";
import {
  useDesignSalesOp,
  useSalesOpportunityDetail,
} from "@/modules/dashboard/opportunity/useSalesOpportunities";
import { IconRulerCrossPen } from "icons";
import { useEffect, useMemo, useRef, useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import FormAccordion from "st/components/Accordion/FormAccordion";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";
import FileInput from "st/components/Form/FileUpload/FileInput";
import RField from "st/components/Form/RField";
import TextAreaInput from "st/components/Form/TextAreaInput";
import { SendApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import type { PricingFormValues } from "../PricingForm.types";
import { getFileAddressDisplay } from "./fileAddressDisplay";

const CUSTOM_UPLOAD = "__custom_upload__";

const todayTehran = () => {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Tehran",
    calendar: "gregory",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const part = (type: string) =>
    parts.find((value) => value.type === type)?.value;
  return [part("year"), part("month"), part("day")].join("-");
};

type Props = {
  salesOpportunityId?: string | null;
};

const DesignAndDescription = ({ salesOpportunityId }: Props) => {
  const { setValue, register, unregister } =
    useFormContext<PricingFormValues>();
  const fileAddress = useWatch({ name: "fileAddress" });
  const title = useWatch({ name: "title" });
  const savedFile = getFileAddressDisplay(fileAddress);
  const opportunityId = salesOpportunityId?.trim() || null;
  const hasOpportunity = Boolean(opportunityId);
  const [designChoice, setDesignChoice] = useState<string | null>(null);
  const [trackedOpportunityId, setTrackedOpportunityId] = useState(opportunityId);
  const attachingUrl = useRef<string | null>(null);
  const lastOpportunityId = useRef(opportunityId);

  // ریست انتخاب طرح هنگام تعویض فرصت (الگوی React: adjust state during render).
  if (trackedOpportunityId !== opportunityId) {
    setTrackedOpportunityId(opportunityId);
    setDesignChoice(null);
  }

  const { detail, isLoading } = useSalesOpportunityDetail(
    hasOpportunity ? (opportunityId ?? undefined) : undefined,
  );
  const { mutateAsync } = useDesignSalesOp(
    hasOpportunity ? (opportunityId ?? undefined) : undefined,
  );

  const designItems = useMemo(
    () =>
      (detail?.designs ?? [])
        .filter((design) => Boolean(design.svgUrl?.trim()))
        .map((design) => ({
          id: design.svgUrl!.trim(),
          label: design.title || "طرح",
        })),
    [detail?.designs],
  );

  const selectItems = useMemo(
    () => [...designItems, { id: CUSTOM_UPLOAD, label: "آپلود طرح دلخواه" }],
    [designItems],
  );

  const effectiveChoice = useMemo(() => {
    if (!hasOpportunity) return null;
    if (designChoice != null) return designChoice;
    if (isLoading) return null;
    const current = typeof fileAddress === "string" ? fileAddress.trim() : "";
    if (designItems.length === 0) return CUSTOM_UPLOAD;
    if (current && designItems.some((item) => item.id === current)) {
      return current;
    }
    if (current) return CUSTOM_UPLOAD;
    return null;
  }, [hasOpportunity, designChoice, isLoading, fileAddress, designItems]);

  // با فرصت: همیشه کمبوی انتخاب طرح. آپلود فقط بدون فرصت یا با «طرح دلخواه».
  const showDesignPicker = hasOpportunity;
  const showUpload = !hasOpportunity || effectiveChoice === CUSTOM_UPLOAD;

  // تعویض فرصت (A→B) → fileAddress پاک شود؛ ورود اولی با فایل ورودی نماند دست‌نخورده.
  useEffect(() => {
    const prevId = lastOpportunityId.current;
    if (prevId === opportunityId) return;
    lastOpportunityId.current = opportunityId;
    attachingUrl.current = null;
    if (prevId && opportunityId && prevId !== opportunityId) {
      setValue("fileAddress", null, {
        shouldDirty: false,
        shouldValidate: false,
      });
    }
  }, [opportunityId, setValue]);

  // وقتی طرح از لیست انتخاب شده، fileAddress را جدا ثبت کن (آپلود خودش RField دارد).
  useEffect(() => {
    if (showUpload) return;
    register("fileAddress", { validate: validators.required });
    return () => unregister("fileAddress", { keepValue: true });
  }, [showUpload, register, unregister]);

  // طرح دلخواه → ثبت روی فرصت با عنوان پیش‌فاکتور یا نام فایل.
  useEffect(() => {
    if (!hasOpportunity || !opportunityId || isLoading) return;
    if (effectiveChoice !== CUSTOM_UPLOAD) return;
    const url = typeof fileAddress === "string" ? fileAddress.trim() : "";
    if (!url) return;
    if (designItems.some((item) => item.id === url)) return;
    if (attachingUrl.current === url) return;

    attachingUrl.current = url;
    const fileName = getFileAddressDisplay(url)?.fileName?.trim();
    const designTitle =
      (typeof title === "string" && title.trim()) ||
      fileName ||
      "طرح دلخواه";

    void (async () => {
      try {
        const response = await mutateAsync({
          url: SendApi.designSalesOp(opportunityId),
          body: {
            title: designTitle,
            designDate: todayTehran(),
            svgUrl: url,
          },
        });
        const data = (response as { data?: { svgUrl?: unknown } } | null)?.data;
        const registered =
          typeof data?.svgUrl === "string" && data.svgUrl.trim()
            ? data.svgUrl.trim()
            : url;
        if (registered !== url) {
          setValue("fileAddress", registered, {
            shouldDirty: true,
            shouldValidate: true,
          });
        }
        setDesignChoice(registered);
        attachingUrl.current = registered;
      } catch {
        attachingUrl.current = null;
      }
    })();
  }, [
    hasOpportunity,
    opportunityId,
    isLoading,
    effectiveChoice,
    fileAddress,
    designItems,
    title,
    mutateAsync,
    setValue,
  ]);

  return (
    <FormAccordion
      title="انتحاب طرح - توضیحات"
      description="انتخاب طرح و توضیحات اضافه"
      icon={<IconRulerCrossPen width={18} height={18} color="" />}
      defaultOpen
    >
      <div className="gap-16x flex flex-col">
        {showDesignPicker && (
          <div className="gap-8x flex flex-col">
            <span className="field-frame-label heading-b6 text-font-default select-none">
              انتخاب طرح
            </span>
            <ComboboxById
              value={effectiveChoice}
              onChange={(value) => {
                const next = value != null ? String(value) : null;
                setDesignChoice(next);
                if (!next || next === CUSTOM_UPLOAD) {
                  setValue("fileAddress", null, {
                    shouldDirty: true,
                    shouldValidate: true,
                  });
                  return;
                }
                setValue("fileAddress", next, {
                  shouldDirty: true,
                  shouldValidate: true,
                });
              }}
              items={selectItems}
              placeholder={
                isLoading
                  ? "در حال بارگذاری طرح‌ها..."
                  : "یک طرح را انتخاب کنید"
              }
              isDisabled={isLoading}
              portal
              size="sm"
            />
          </div>
        )}

        {showUpload && (
          <RField
            Component={FileInput}
            name="fileAddress"
            label={hasOpportunity ? "بارگذاری طرح دلخواه" : "بارگذاری طرح"}
            placeholder={
              savedFile?.fileName ?? "فایل svg مورد نظر خود را بارگذاری کنید."
            }
            validate={validators.required}
            acceptedFileTypes={["image/svg+xml"]}
            showImage={false}
            size="sm"
            restType="product"
          />
        )}

        <RField
          Component={TextAreaInput}
          name="description"
          label="توضیحات"
          placeholder="اگر توضیح یا نکته‌ای درباره این استعلام قیمت وجود دارد، در این قسمت وارد کنید."
          size="sm"
        />
      </div>
    </FormAccordion>
  );
};

export default DesignAndDescription;

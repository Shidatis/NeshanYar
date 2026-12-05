"use client";
import { useSalesOpportunityDetail } from "@/modules/dashboard/opportunity/useSalesOpportunities";
import { IconRulerCrossPen } from "icons";
import { useEffect, useMemo, useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import FormAccordion from "st/components/Accordion/FormAccordion";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";
import FileInput from "st/components/Form/FileUpload/FileInput";
import RField from "st/components/Form/RField";
import TextAreaInput from "st/components/Form/TextAreaInput";
import { validators } from "st/constants/validators";
import type { PricingFormValues } from "../PricingForm.types";
import { getFileAddressDisplay } from "./fileAddressDisplay";

const CUSTOM_UPLOAD = "__custom_upload__";

type Props = {
  salesOpportunityId?: string | null;
};

const DesignAndDescription = ({ salesOpportunityId }: Props) => {
  const { setValue, register, unregister } =
    useFormContext<PricingFormValues>();
  const fileAddress = useWatch({ name: "fileAddress" });
  const savedFile = getFileAddressDisplay(fileAddress);
  const hasOpportunity = Boolean(salesOpportunityId);
  const [designChoice, setDesignChoice] = useState<string | null>(null);

  const { detail, isLoading } = useSalesOpportunityDetail(
    hasOpportunity ? (salesOpportunityId ?? undefined) : undefined,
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

  const hasDesignList = hasOpportunity && designItems.length > 0;
  const showUpload =
    !hasOpportunity ||
    (!isLoading && designItems.length === 0) ||
    designChoice === CUSTOM_UPLOAD;

  useEffect(() => {
    if (!hasDesignList) {
      setTimeout(() => {
        setDesignChoice(null);
      }, 0);
      return;
    }

    const current = typeof fileAddress === "string" ? fileAddress : null;
    if (current && designItems.some((item) => item.id === current)) {
      setTimeout(() => {
        setDesignChoice(current);
      }, 0);
      return;
    }
    if (current) {
      setTimeout(() => {
        setDesignChoice(CUSTOM_UPLOAD);
      }, 0);
    }
  }, [hasDesignList, designItems, fileAddress]);

  // وقتی طرح از لیست انتخاب شده، fileAddress را جدا ثبت کن (آپلود خودش RField دارد).
  // keepValue: با سوییچ به FileInput لینک ذخیره‌شده پاک نشود.
  useEffect(() => {
    if (showUpload) return;
    register("fileAddress", { validate: validators.required });
    return () => unregister("fileAddress", { keepValue: true });
  }, [showUpload, register, unregister]);

  return (
    <FormAccordion
      title="انتحاب طرح - توضیحات"
      description="انتخاب طرح و توضیحات اضافه"
      icon={<IconRulerCrossPen width={18} height={18} color="" />}
      defaultOpen
    >
      <div className="gap-16x flex flex-col">
        {(hasDesignList || (hasOpportunity && isLoading)) && (
          <div className="gap-8x flex flex-col">
            <span className="field-frame-label heading-b6 text-font-default select-none">
              انتخاب طرح
            </span>
            <ComboboxById
              value={designChoice}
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
            label={hasDesignList ? "بارگذاری طرح دلخواه" : "بارگذاری طرح"}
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

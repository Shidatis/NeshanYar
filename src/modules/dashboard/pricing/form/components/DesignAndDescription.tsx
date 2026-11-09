"use client";
import { IconRulerCrossPen } from "icons";
import FormAccordion from "st/components/Accordion/FormAccordion";
import FileInput from "st/components/Form/FileUpload/FileInput";
import RField from "st/components/Form/RField";
import TextAreaInput from "st/components/Form/TextAreaInput";
import { validators } from "st/constants/validators";
import { useWatch } from "react-hook-form";
import { getFileAddressDisplay } from "./fileAddressDisplay";

const DesignAndDescription = () => {
  // نمایش فایل ذخیره‌شده؛ با reset یا تعویض محاسبه به‌روز می‌شود
  const fileAddress = useWatch({ name: "fileAddress" });
  const savedFile = getFileAddressDisplay(fileAddress);

  return (
    <FormAccordion
      title="انتحاب طرح - توضیحات"
      description="انتخاب طرح و توضیحات اضافه"
      icon={<IconRulerCrossPen width={18} height={18} color="" />}
      defaultOpen
    >
      <div className="gap-16x flex flex-col">
        <RField
          Component={FileInput}
          name="fileAddress"
          placeholder={
            savedFile?.fileName ?? "فایل svg مورد نظر خود را بارگذاری کنید."
          }
          validate={validators.required}
          acceptedFileTypes={["image/svg+xml"]}
          showImage={false}
          size="sm"
        />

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

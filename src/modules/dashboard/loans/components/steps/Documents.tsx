import React, { useState } from "react";
import { useForm } from "react-hook-form";
import RForm from "st/components/Form/RForm";
import LoanStepShell from "../LoanStepShell";
import Button from "st/components/Button";
import RField from "st/components/Form/RField";
import TextInput from "st/components/Form/TextInput";
import { multiplyValidator } from "st/utils/utils";
import { validators } from "st/constants/validators";
import FaqItem from "st/components/Accordion/FaqItem";
import ComboboxData from "st/components/Form/ComboboxData";
import { GetApi } from "st/constants/api";
import Combobox from "st/components/Form/Combobox/Combobox";
import LoadingSpinner from "st/components/LoadingSpinner";
import { formatNumber } from "st/utils/parser";
import LoanDocumentsUpload from "../LoanDocumentsUpload";
import type { UploadedFileAttachment } from "st/components/Form/FileUpload/FileUploadProvider";

type DocumentsForm = {
  documents: UploadedFileAttachment[];
};
const mockConditions = ["داشتن رتبه اعتباری A/B", "تاییدی سریع"];
const Documents = ({
  onNext,
  onPrevious,
}: {
  onNext: () => void;
  onPrevious: () => void;
}) => {
  const [result, setResult] = useState<"idle" | "calculating" | "success">(
    "idle",
  );

  const handleSubmit = async (data: DocumentsForm) => {
    setResult("success");
  };
  const methods = useForm<DocumentsForm>();
  //   const handleSubmit = (data: AuthenticationForm) => {};
  return (
    <RForm
      methods={methods}
      onSubmit={handleSubmit}
      className="gap-24x flex flex-col md:w-[655px]"
    >
      <LoanStepShell
        title="مدارک"
        footer={
          <div className="gap-16x border-border-subtle pt-16x flex flex-col border-t sm:flex-row-reverse sm:items-center sm:justify-between">
            <Button onPress={onNext}>مرحله بعد</Button>
            <Button
              type="button"
              color="ghost"
              variant="outlined"
              onPress={onPrevious}
            >
              مرحله قبل
            </Button>
          </div>
        }
      >
        <p className="body-base text-font-neutral">
          مدارک مورد نیاز مربوط به طرح انتخاب شده را بارگذاری کنید.
        </p>

        <FaqItem
          title="مشاهده مدارک مورد نیاز طرح انتخاب شده"
          variant="primary"
          className=" rounded-8r!"
        >
          <div className="gap-4x flex flex-col">
            {mockConditions.map((condition, index) => (
              <div className="gap-4x flex items-center" key={index}>
                <span className="text-font-default">✔</span>
                <p className="body-base text-font-neutral">{condition}</p>
              </div>
            ))}
          </div>
        </FaqItem>
        <RField
          name="documents"
          label="بارگذاری فایل"
          Component={LoanDocumentsUpload}
          acceptedFileTypes={["image/png", "image/jpeg", "application/zip"]}
          maxCount={10}
          validate={validators.required}
        />
      </LoanStepShell>
    </RForm>
  );
};

export default Documents;

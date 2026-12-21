import { useState } from "react";
import { useForm } from "react-hook-form";
import Button from "st/components/Button";
import type { ComboOption } from "st/components/Form/Combobox/Combobox";
import CustomDatePicker from "st/components/Form/DatePicker/CustomDatePicker";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextAreaInput from "st/components/Form/TextAreaInput";
import { validators } from "st/constants/validators";
import FollowUpOwnerField from "../FollowUpOwnerField";
import { HintBox, StepFooter } from "../FollowUpModalParts";

type DesignCustomForm = {
  customText: string;
  dueAt: string;
};

type Props = {
  owner?: ComboOption;
  onSubmit: (
    values: { customText: string; dueAt?: string },
    owner?: ComboOption,
  ) => void;
  onBack: () => void;
  isSubmitting: boolean;
};

/** ثبت نتیجه دلخواه — تاریخ و مسئول اختیاری */
const DesignCustomResultStep = ({
  owner,
  onSubmit,
  onBack,
  isSubmitting,
}: Props) => {
  const [selectedOwner, setSelectedOwner] = useState<ComboOption>();
  const methods = useForm<DesignCustomForm>({
    defaultValues: { customText: "", dueAt: "" },
  });
  const currentOwner = selectedOwner ?? owner;

  return (
    <RForm
      methods={methods}
      onSubmit={(values) =>
        onSubmit(
          {
            customText: values.customText.trim(),
            ...(values.dueAt ? { dueAt: values.dueAt } : {}),
          },
          currentOwner,
        )
      }
      className="gap-24x flex flex-col"
    >
      <HintBox
        title="ثبت نتیجه دلخواه"
        description="نتیجه دلخواه خود را ثبت کنید و در صورت نیاز پیگیری بعدی را تنظیم کنید."
      />
      <RField
        name="customText"
        label="ثبت نتیجه"
        Component={TextAreaInput}
        rows={4}
        placeholder="نتیجه دلخواه خود را اینجا وارد کنید."
        validate={validators.required}
      />
      <RField
        name="dueAt"
        label="تاریخ پیگیری بعدی (اختیاری)"
        Component={CustomDatePicker}
        withTime
        placeholder="تاریخ و ساعت را انتخاب کنید"
        hasClear
      />
      <FollowUpOwnerField
        owner={selectedOwner ?? owner}
        onChange={(value) => setSelectedOwner(value ?? undefined)}
      />
      <StepFooter onBack={onBack}>
        <Button type="submit" className="w-full" isPending={isSubmitting}>
          ثبت نتیجه
        </Button>
      </StepFooter>
    </RForm>
  );
};

export default DesignCustomResultStep;

import { useState } from "react";
import { useForm } from "react-hook-form";
import Button from "st/components/Button";
import type { ComboOption } from "st/components/Form/Combobox/Combobox";
import CustomDatePicker from "st/components/Form/DatePicker/CustomDatePicker";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import { validators } from "st/constants/validators";
import FollowUpOwnerField from "../FollowUpOwnerField";
import { HintBox, StepFooter } from "../FollowUpModalParts";

type DesignFollowUpForm = { dueAt: string };

type Props = {
  hintTitle: string;
  hintDescription: string;
  owner?: ComboOption;
  /** اگر true باشد دکمه «ثبت بدون نیاز به تنظیم پیگیری مجدد» نمایش داده می‌شود */
  allowSkipFollowUp?: boolean;
  onSubmit: (dueAt: string, owner?: ComboOption) => void;
  onSkipFollowUp?: (owner?: ComboOption) => void;
  onBack: () => void;
  isSubmitting: boolean;
};

/** تاریخ پیگیری + مسئول برای نتایج طراحی (تایید / اصلاح / رد / در انتظار) */
const DesignFollowUpStep = ({
  hintTitle,
  hintDescription,
  owner,
  allowSkipFollowUp = false,
  onSubmit,
  onSkipFollowUp,
  onBack,
  isSubmitting,
}: Props) => {
  const [selectedOwner, setSelectedOwner] = useState<ComboOption>();
  const methods = useForm<DesignFollowUpForm>({ defaultValues: { dueAt: "" } });
  const currentOwner = selectedOwner ?? owner;

  return (
    <RForm
      methods={methods}
      onSubmit={(values) => onSubmit(values.dueAt, currentOwner)}
      className="gap-24x flex flex-col"
    >
      <HintBox title={hintTitle} description={hintDescription} />
      <RField
        name="dueAt"
        label="تاریخ پیگیری بعدی"
        Component={CustomDatePicker}
        withTime
        placeholder="تاریخ و ساعت را انتخاب کنید"
        validate={validators.required}
      />
      <FollowUpOwnerField
        owner={currentOwner}
        onChange={(value) => setSelectedOwner(value ?? undefined)}
      />
      <div className="gap-16x flex flex-col">
        <StepFooter onBack={onBack}>
          <Button type="submit" className="w-full" isPending={isSubmitting}>
            ثبت پیگیری مجدد
          </Button>
        </StepFooter>
        {allowSkipFollowUp ? (
          <Button
            type="button"
            variant="outlined"
            className="w-full"
            isPending={isSubmitting}
            onPress={() => onSkipFollowUp?.(currentOwner)}
          >
            ثبت بدون نیاز به تنظیم پیگیری مجدد
          </Button>
        ) : null}
      </div>
    </RForm>
  );
};

export default DesignFollowUpStep;

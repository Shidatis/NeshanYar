import { useForm } from "react-hook-form";
import Button from "st/components/Button";
import CustomDatePicker from "st/components/Form/DatePicker/CustomDatePicker";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import { validators } from "st/constants/validators";
import { HintBox, StepFooter } from "../FollowUpModalParts";

type FollowUpDateForm = { dueAt: string };

type Props = {
  hintTitle: string;
  hintDescription: string;
  onSubmit: (dueAt: string) => void;
  onBack: () => void;
  isSubmitting: boolean;
};

/** تعیین تاریخ پیگیری بعدی («هنوز پاسخی دریافت نشد» و «منتظر پاسخ مشتری») */
const FollowUpDateStep = ({
  hintTitle,
  hintDescription,
  onSubmit,
  onBack,
  isSubmitting,
}: Props) => {
  const methods = useForm<FollowUpDateForm>({ defaultValues: { dueAt: "" } });

  return (
    <RForm
      methods={methods}
      onSubmit={(values) => onSubmit(values.dueAt)}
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
      <StepFooter onBack={onBack}>
        <Button type="submit" className="w-full" isPending={isSubmitting}>
          ثبت پیگیری مجدد
        </Button>
      </StepFooter>
    </RForm>
  );
};

export default FollowUpDateStep;

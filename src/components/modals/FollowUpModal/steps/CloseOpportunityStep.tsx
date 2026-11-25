import { useForm } from "react-hook-form";
import Button from "st/components/Button";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextAreaInput from "st/components/Form/TextAreaInput";
import { validators } from "st/constants/validators";
import { HintBox, StepFooter } from "../FollowUpModalParts";

type CloseOpportunityForm = { reason: string };

type Props = {
  onSubmit: (reason: string) => void;
  onBack: () => void;
  isSubmitting: boolean;
};

const CloseOpportunityStep = ({ onSubmit, onBack, isSubmitting }: Props) => {
  const methods = useForm<CloseOpportunityForm>({
    defaultValues: { reason: "" },
  });

  return (
    <RForm
      methods={methods}
      onSubmit={(values) => onSubmit(values.reason.trim())}
      className="gap-24x flex flex-col"
    >
      <HintBox
        title="بستن فرصت فروش"
        description="مشتری تمایل به ادامه همکاری و ارتباط نداشت و این فرصت فروش بسته شد."
      />
      <RField
        name="reason"
        label="دلیل بستن فرصت فروش"
        Component={TextAreaInput}
        rows={5}
        placeholder="لطفا دلیل دقیق بستن این فرصت را وارد کنید."
        validate={validators.required}
      />
      <StepFooter onBack={onBack}>
        <Button type="submit" className="w-full" isPending={isSubmitting}>
          بستن فرصت فروش
        </Button>
      </StepFooter>
    </RForm>
  );
};

export default CloseOpportunityStep;

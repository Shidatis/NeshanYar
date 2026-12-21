import type { SalesOpStage } from "@/modules/dashboard/opportunity/opportunity.types";
import { useForm } from "react-hook-form";
import Button from "st/components/Button";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextInput from "st/components/Form/TextInput";
import { validators } from "st/constants/validators";
import { multiplyValidator } from "st/utils/utils";
import { HintBox, StageBadge, StepFooter } from "../FollowUpModalParts";

type ChangePhoneForm = { phone: string };

type Props = {
  stage?: SalesOpStage;
  phone?: string;
  onSave: (phone: string) => void;
  onCancel: () => void;
};

/** تغییر شماره تماس ارسال پیامک */
const ChangePhoneStep = ({ stage, phone, onSave, onCancel }: Props) => {
  const methods = useForm<ChangePhoneForm>({ defaultValues: { phone: "" } });

  return (
    <RForm
      methods={methods}
      onSubmit={(values) => onSave(values.phone)}
      className="gap-24x flex flex-col"
    >
      <StageBadge stage={stage} />
      {phone && <HintBox title="شماره تماس ذخیره شده" description={phone} />}
      <RField
        name="phone"
        label="شماره تماس جدید را وارد کنید"
        Component={TextInput}
        number
        hasSeparator={false}
        maxLength={11}
        placeholder="شماره تماس جدید را وارد کنید."
        validate={multiplyValidator([
          validators.required,
          validators.mobileNumber,
        ])}
      />
      <StepFooter onBack={onCancel} backLabel="لغو تغییر" hasBackIcon={false}>
        <Button type="submit" className="w-full">
          ذخیره تغییرات
        </Button>
      </StepFooter>
    </RForm>
  );
};

export default ChangePhoneStep;

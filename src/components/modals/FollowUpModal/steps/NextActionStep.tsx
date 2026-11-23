import { useForm, useWatch } from "react-hook-form";
import Button from "st/components/Button";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextAreaInput from "st/components/Form/TextAreaInput";
import {
  AccentBox,
  HintBox,
  OptionRow,
  StepFooter,
} from "../FollowUpModalParts";

type CustomResultForm = { text: string };

type Props = {
  onSendProforma: () => void;
  onAwaitCustomer: () => void;
  onConvert: () => void;
  onCloseOpportunity: () => void;
  onSaveCustomResult: (text: string) => void;
  onBack: () => void;
  isSubmitting: boolean;
};

/** مرحله ۲ بعد از «مشتری پاسخ داد» */
const NextActionStep = ({
  onSendProforma,
  onAwaitCustomer,
  onConvert,
  onCloseOpportunity,
  onSaveCustomResult,
  onBack,
  isSubmitting,
}: Props) => {
  const methods = useForm<CustomResultForm>({ defaultValues: { text: "" } });
  const text = useWatch({ control: methods.control, name: "text" });

  return (
    <div className="gap-24x flex flex-col">
      <HintBox
        title="مشتری پاسخ داد"
        description="فقط پیگیری بعدی مرتبط را مشخص کنید."
      />
      <AccentBox className="p-16x rounded-12r">
        پیگیری بعدی شما در جزئیات فرصت‌فروش مورد نظر قابل مدیریت و مشاهده است.
      </AccentBox>

      <div className="gap-12x flex flex-col">
        <OptionRow
          label="ارسال نسخه نهایی پیش‌فاکتور"
          onPress={onSendProforma}
        />
        <OptionRow label="منتظر پاسخ مشتری" onPress={onAwaitCustomer} />
        <OptionRow label="تبدیل به پروژه" onPress={onConvert} />
        <OptionRow label="بستن فرصت" onPress={onCloseOpportunity} />
      </div>

      <RForm
        methods={methods}
        onSubmit={(values) => onSaveCustomResult(values.text.trim())}
        className="gap-16x flex flex-col"
      >
        <RField
          name="text"
          label="ثبت نتیجه اختیاری"
          Component={TextAreaInput}
          rows={3}
          placeholder="در صورتی که پیگیری دلخواه شما در هیچ‌یک از موارد بالا نبود می‌توانید به صورت دلخواه آن را اینجا وارد کنید."
        />
        <Button
          type="submit"
          className="w-full"
          isDisabled={!text.trim()}
          isPending={isSubmitting}
        >
          ثبت پیگیری دلخواه
        </Button>
      </RForm>

      <StepFooter onBack={onBack} />
    </div>
  );
};

export default NextActionStep;

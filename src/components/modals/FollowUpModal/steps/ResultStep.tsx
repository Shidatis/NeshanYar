import { IconCheck } from "icons";
import { useForm, useWatch } from "react-hook-form";
import Button from "st/components/Button";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextAreaInput from "st/components/Form/TextAreaInput";
import { ResultIconBox } from "@/components/ResultMessage";
import { OptionRow } from "../FollowUpModalParts";

type ConversationForm = { text: string };

type Props = {
  onAnswered: () => void;
  onNoAnswer: () => void;
  onCancelled: () => void;
  onSaveConversation: (text: string) => void;
  isSubmitting: boolean;
  isCancelling: boolean;
};

const ResultStep = ({
  onAnswered,
  onNoAnswer,
  onCancelled,
  onSaveConversation,
  isSubmitting,
  isCancelling,
}: Props) => {
  const methods = useForm<ConversationForm>({ defaultValues: { text: "" } });
  const text = useWatch({ control: methods.control, name: "text" });

  return (
    <div className="gap-24x flex flex-col">
      <div className="gap-8x flex flex-col items-center text-center">
        <ResultIconBox>
          <IconCheck width={24} height={24} />
        </ResultIconBox>
        <p className="heading-b6 text-font-default">تعامل ثبت شد</p>
        <p className="body-base text-font-neutral">
          فقط نتیجه لازم را انتخاب کنید.
        </p>
      </div>

      <div className="gap-12x flex flex-col">
        <p className="heading-b6 text-font-default">نتیجه پیگیری</p>
        <OptionRow
          label="مشتری پاسخ داد"
          onPress={onAnswered}
          isDisabled={isSubmitting}
        />
        <OptionRow
          label="هنوز پاسخی دریافت نشد"
          onPress={onNoAnswer}
          isDisabled={isSubmitting}
        />
        <OptionRow
          label="فعلا منتفی شد"
          onPress={onCancelled}
          isPending={isCancelling}
          isDisabled={isSubmitting && !isCancelling}
        />
      </div>

      <RForm
        methods={methods}
        onSubmit={(values) => onSaveConversation(values.text.trim())}
        className="gap-16x flex flex-col"
      >
        <RField
          name="text"
          label="ثبت مکالمه ( اختیاری )"
          Component={TextAreaInput}
          rows={4}
          placeholder="در صورت تمایل می‌توانید مکالمه خود با مشتری را وارد کنید یا نتیجه پیگیری دلخواه خود را وارد کنید."
        />
        <Button
          type="submit"
          className="w-full"
          isDisabled={!text.trim() || isCancelling}
          isPending={isSubmitting && !isCancelling}
        >
          ثبت مکالمه
        </Button>
      </RForm>
    </div>
  );
};

export default ResultStep;

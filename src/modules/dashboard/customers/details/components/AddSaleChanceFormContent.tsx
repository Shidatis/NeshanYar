"use client";

import { IconClose } from "icons";
import { useForm } from "react-hook-form";
import Button from "st/components/Button";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextAreaInput from "st/components/Form/TextAreaInput";
import TextInput from "st/components/Form/TextInput";

type AddSaleChanceForm = {
  customerName: string;
  chanceName: string;
  chanceValue: string;
  chanceDescription: string;
};

type Props = {
  onCancel: () => void;
  onSuccess?: () => void;
  customerName?: string;
};

export function AddSaleChanceFormContent({
  onCancel,
  onSuccess,
  customerName,
}: Props) {
  const methods = useForm<AddSaleChanceForm>({
    defaultValues: {
      customerName: customerName ?? "",
      chanceName: "",
      chanceValue: "",
      chanceDescription: "",
    },
  });

  return (
    <RForm
      className="gap-24x flex flex-col items-start"
      methods={methods}
      onSubmit={() => {
        methods.reset();
        onSuccess?.();
        onCancel();
      }}
    >
      <div className="pb-12x flex w-full flex-col items-start justify-between md:flex-row md:items-center md:pb-0">
        <div className="gap-16x md:gap-2x flex flex-col">
          <h6 className="heading-b6 text-font-default">افزودن فرصت فروش</h6>
          <p className="body-base text-font-neutral">
            پرونده مشتری را در چند قدم کوتاه ثبت کنید
          </p>
        </div>
        <Button
          size="md"
          shape="rounded"
          color="ghost"
          className="hidden md:block"
          onPress={onCancel}
          icon={<IconClose width={20} height={20} />}
          iconOnly
        />
      </div>
      <div className="gap-16x grid w-full grid-cols-1 md:grid-cols-2">
        <RField
          name="customerName"
          label="انتخاب مشتری"
          Component={TextInput}
          placeholder="مشتری را انتخاب کنید"
          isDisabled
        />
        <RField
          name="chanceName"
          label="نام فرصت"
          Component={TextInput}
          placeholder="مثلا فروشگاه آرین"
        />
        <RField
          name="chanceValue"
          label="ارزش تقریبی پروژه"
          Component={TextInput}
          placeholder="مثلا 100000000"
          Left={<p className="body-base text-font-neutral">تومان</p>}
          number
          hasSeparator
          className="md:col-span-2"
        />
        <RField
          name="chanceDescription"
          label="توضیح کوتاه (اختیاری)"
          Component={TextAreaInput}
          rows={4}
          placeholder="هرگونه توضیح اضافه در ارتباط با این فرصت فروش را اینجا وارد کنید."
          className="md:col-span-2"
        />
      </div>
      <div className="gap-16x pt-12x border-border-subtle grid w-full border-t border-dashed md:grid-cols-2">
        <Button size="lg" color="primary" type="submit" className="md:order-2">
          ثبت فرصت فروش
        </Button>
        <Button
          size="lg"
          color="ghost"
          onPress={() => {
            methods.reset();
            onCancel();
          }}
        >
          لغو و بازگشت
        </Button>
      </div>
    </RForm>
  );
}

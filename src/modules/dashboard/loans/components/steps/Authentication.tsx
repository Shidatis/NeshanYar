"use client";
import { useForm } from "react-hook-form";
import Button from "st/components/Button";
import RForm from "st/components/Form/RForm";
import LoanStepShell from "../LoanStepShell";
import RField from "st/components/Form/RField";
import TextInput from "st/components/Form/TextInput";
import { validators } from "st/constants/validators";
import { multiplyValidator } from "st/utils/utils";
import { useState } from "react";

interface AuthenticationForm {
  nationalCode: string;
  phoneNumber: string;
}

const Authentication = ({ onSuccess }: { onSuccess: () => void }) => {
  const [result, setResult] = useState<"idle" | "success" | "error">("idle");

  const handleSubmit = async (data: AuthenticationForm) => {
    setResult("idle");
    // mock: مثلاً اگر کدملی به 0 ختم شود خطا، وگرنه موفق
    await new Promise((r) => setTimeout(r, 500));
    const ok = !data.nationalCode.endsWith("0");

    if (!ok) {
      setResult("error");
      return;
    }
    setResult("success");
    setTimeout(() => onSuccess(), 800); // بعد از پیام موفقیت برود مرحله بعد
  };
  const methods = useForm<AuthenticationForm>();
  //   const handleSubmit = (data: AuthenticationForm) => {};
  return (
    <RForm
      methods={methods}
      onSubmit={handleSubmit}
      className="gap-24x flex flex-col md:w-[655px]"
    >
      <LoanStepShell
        title="احراز هویت"
        footer={
          <div className="border-border-subtle pt-16x flex justify-end border-t">
            <Button type="submit">بررسی و احراز هویت</Button>
          </div>
        }
      >
        <div className="p-12x rounded-10r bg-surface accentSubtle border-border-accent border">
          <h5 className="heading-5 text-font-accent">
            ! لطفا کد ملی و شماره موبایل مشتری خود را جهت استعلام تطابق وارد
            نمایید.
          </h5>
        </div>
        {result === "error" && (
          <h5 className="heading-5 text-font-error">
            احراز هویت انجام نشد.
            <br />
            لطفاً از صحت کد ملی و شماره تماس واردشده و تطابق آن‌ها با اطلاعات
            ثبت‌شده اطمینان حاصل کنید.{" "}
          </h5>
        )}
        {result === "success" && (
          <h5 className="heading-5 text-font-success">
            احراز هویت با موفقیت انجام شد. در حال انتقال به صفحه انتخاب طرح
            هستید.{" "}
          </h5>
        )}
        <div className="gap-16x flex flex-col">
          <RField
            Component={TextInput}
            name="nationalCode"
            label="کد ملی"
            placeholder="کدملی مطابق با شماره تماس را وارد کنید"
            validate={multiplyValidator([
              validators.required,
              validators.nationalCode,
            ])}
          />
          <RField
            Component={TextInput}
            name="phoneNumber"
            label="شماره تماس"
            placeholder="شماره تماس مطابق با کدملی را وارد کنید"
            validate={multiplyValidator([
              validators.required,
              validators.mobileNumber,
            ])}
          />
        </div>
      </LoanStepShell>
    </RForm>
  );
};

export default Authentication;

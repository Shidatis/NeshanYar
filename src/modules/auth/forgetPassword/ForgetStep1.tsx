"use client";

import { IconArrowLeft, IconPhone } from "icons";
import Link from "next/link";
import Button from "st/components/Button";
import RField from "st/components/Form/RField";
import TextInput from "st/components/Form/TextInput";
import { validators } from "st/constants/validators";
import { multiplyValidator } from "st/utils/utils";

const ForgetStep1 = ({ isPending }: { isPending?: boolean }) => {
  return (
    <>
      {/* <Link
        href="/login"
        className="bg-surface-default rounded-16r p-8x gap-8x body-base text-font-default flex w-full items-center justify-center"
      >
        <IconArrowLeft color="" className="size-5" />
        بازگشت به صفحه ورود
      </Link> */}
      <Link href="/login" className="w-full">
        <Button iconLeft={<IconArrowLeft />} color="ghost" className="w-full">
          بازگشت به صفحه ورود
        </Button>
      </Link>

      <div className="gap-8x flex flex-col">
        <RField
          name="phone"
          label="شماره تماس"
          Component={TextInput}
          number
          hasSeparator={false}
          placeholder="شماره تماس خود را وارد کنید."
          Left={<IconPhone className="text-font-neutral" color="" />}
          validate={multiplyValidator([
            validators.required,
            validators.mobileNumber,
          ])}
        />
      </div>

      <Button className="w-full" type="submit" isPending={isPending}>
        دریافت کد یکبار مصرف
      </Button>
    </>
  );
};

export default ForgetStep1;

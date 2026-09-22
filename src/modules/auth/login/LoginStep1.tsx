"use client";

import { IconPhone } from "icons";
import Link from "next/link";
import Button from "st/components/Button";
import PasswordInput from "st/components/Form/PasswordInput";
import RField from "st/components/Form/RField";
import TextInput from "st/components/Form/TextInput";
import { validators } from "st/constants/validators";
import { multiplyValidator } from "st/utils/utils";
import type { ILoginType } from "./types";

const LoginStep1 = ({
  loginType,
  isPending,
}: {
  loginType: ILoginType;
  isPending?: boolean;
}) => {
  return (
    <>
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
        {loginType === "password" && (
          <RField
            name="password"
            label="رمز عبور"
            Component={PasswordInput}
            placeholder="رمز عبور خود را وارد کنید."
            validate={validators.required}
          />
        )}
      </div>
      <div className="gap-8x flex flex-col">
        <Button className="w-full" type="submit" isPending={isPending}>
          وارد شوید
        </Button>
        <div className="gap-8x flex flex-col justify-between sm:flex-row">
          <p className="body-base text-font-neutral">
            رمز عبور خود را فراموش کرده‌اید؟
          </p>
          <Link
            className="body-base text-font-brand underline-offset-4 hover:underline"
            href="/forget-password"
          >
            بازیابی رمز عبور
          </Link>
        </div>
      </div>
    </>
  );
};

export default LoginStep1;

"use client";

import ModalFooter from "@/components/modals/ModalFooter";
import ModalHeader from "@/components/modals/ModalHeader";
import { useForm, useWatch } from "react-hook-form";
import CheckboxGroup from "st/components/Form/CheckboxGroup/CheckBoxGroup";
import PasswordInput from "st/components/Form/PasswordInput";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextInput from "st/components/Form/TextInput";
import { ResponsiveModal } from "st/components/Modal";

const roles = [
  { value: "accountant", label: "حسابدار" },
  { value: "salesperson", label: "فروشنده" },
  { value: "manager", label: "مدیر" },
];
const roleValues = roles.map(({ value }) => value);
const roleOptions = [{ value: "all", label: "همه" }, ...roles];

interface Props {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export default function AccountingAddUserModal({
  isOpen,
  onOpenChange,
}: Props) {
  const methods = useForm({
    defaultValues: {
      phone: "",
      fullName: "",
      password: "",
      roles: [] as string[],
    },
  });
  const selectedRoles = useWatch({ control: methods.control, name: "roles" });

  const handleOpenChange = (open: boolean) => {
    if (!open) methods.reset();
    onOpenChange(open);
  };

  const handleRolesChange = (selected: string[]) => {
    const hadAll = selectedRoles.includes("all");
    const hasAll = selected.includes("all");
    const individualRoles = selected.filter((role) => role !== "all");

    if (hadAll !== hasAll) {
      methods.setValue("roles", hasAll ? ["all", ...roleValues] : []);
    } else if (individualRoles.length === roles.length) {
      methods.setValue("roles", ["all", ...roleValues]);
    } else {
      methods.setValue("roles", individualRoles);
    }
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      modalClassName="w-[600px]"
      modalName="accounting-add-user"
    >
      <RForm
        methods={methods}
        onSubmit={() => undefined}
        className="gap-24x flex flex-col"
      >
        <ModalHeader
          title="افزودن کاربر"
          description="اطلاعات کاربر را وارد کنید."
          onOpenChange={handleOpenChange}
        />
        <div className="gap-16x flex flex-col">
          <RField
            name="phone"
            label="شماره تماس"
            placeholder="شماره تماس کاربر را وارد کنید"
            Component={TextInput}
            number
            hasSeparator={false}
            maxLength={11}
          />
          <p className="body-base text-font-error">
            اگر کاربر قبلاً در پلتفرم ثبت‌نام کرده باشد، با وارد کردن شماره
            موبایل، نام و نام خانوادگی او به‌صورت خودکار تکمیل می‌شود و نیازی به
            تعیین رمز عبور نیست.
          </p>
          <RField
            name="fullName"
            label="نام و نام‌خانوادگی"
            placeholder="نام و نام‌خانوادگی کاربر را وارد کنید"
            Component={TextInput}
          />
          <RField
            name="password"
            label="رمز عبور"
            placeholder="یک رمز عبور برای کاربر تعیین کنید"
            Component={PasswordInput}
            autoComplete="new-password"
          />
          <RField
            name="roles"
            label="نقش در این کسب‌وکار"
            Component={CheckboxGroup}
            options={roleOptions}
            orientation="horizontal"
            CheckBoxWrapperClassName="gap-16x"
            onChange={handleRolesChange}
          />
        </div>
        <ModalFooter
          onOpenChange={handleOpenChange}
          cancelButtonText="لغو و بازگشت"
          submitButtonText="افزودن کاربر"
        />
      </RForm>
    </ResponsiveModal>
  );
}

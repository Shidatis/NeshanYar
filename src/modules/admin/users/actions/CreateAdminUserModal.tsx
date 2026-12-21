"use client";

import ModalFooter from "@/components/modals/ModalFooter";
import ModalHeader from "@/components/modals/ModalHeader";
import { useForm } from "react-hook-form";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextInput from "st/components/Form/TextInput";
import { ResponsiveModal } from "st/components/Modal";
import { GetApi, SendApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { useApiMutation } from "st/hooks/useApi";
import { multiplyValidator } from "st/utils/utils";

type FormValues = {
  fullName: string;
  phone: string;
  companyName: string;
};

const DEFAULT_VALUES: FormValues = {
  fullName: "",
  phone: "",
  companyName: "",
};

type Props = {
  ref: ModalRefType;
};

const CreateAdminUserModal = ({ ref }: Props) => {
  const methods = useForm<FormValues>({ defaultValues: DEFAULT_VALUES });

  const { isOpen, close } = useModalController({
    ref,
    onOpen: () => methods.reset(DEFAULT_VALUES),
    onClose: () => methods.reset(DEFAULT_VALUES),
  });

  const handleOpenChange = (open: boolean) => {
    if (!open) close();
  };

  const { mutate: createUser, isPending } = useApiMutation({
    url: SendApi.adminCreateUser,
    method: "POST",
    invalidateQueries: [GetApi.adminUsers.key],
    successMessage: "کاربر با موفقیت افزوده شد",
    onSuccess: () => {
      close();
    },
  });

  const handleSubmit = (values: FormValues) => {
    createUser({
      fullName: values.fullName.trim(),
      phone: values.phone.trim(),
      companyName: values.companyName.trim(),
    });
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      modalClassName="max-w-[600px]"
      modalName="افزودن کاربر جدید"
    >
      <RForm
        methods={methods}
        onSubmit={handleSubmit}
        className="gap-24x flex flex-col"
      >
        <ModalHeader
          title="افزودن کاربر جدید"
          description="کاربر جدید تابلویار را اضافه کنید."
          onOpenChange={handleOpenChange}
        />

        <div className="gap-16x flex flex-col">
          <div className="gap-16x grid grid-cols-1 sm:grid-cols-2">
            <RField
              name="fullName"
              label="نام کاربر"
              Component={TextInput}
              placeholder="مثال: امیر مطهری"
              validate={validators.required}
            />
            <RField
              name="phone"
              label="شماره تماس"
              Component={TextInput}
              placeholder="مثال: 09121234567"
              number
              hasSeparator={false}
              maxLength={11}
              validate={multiplyValidator([
                validators.required,
                validators.mobileNumber,
              ])}
            />
          </div>

          <RField
            name="companyName"
            label="نام تابلوسازی"
            Component={TextInput}
            placeholder="مثال: تابلوسازی الماس"
            validate={validators.required}
          />
        </div>

        <ModalFooter
          onOpenChange={handleOpenChange}
          cancelButtonText="لغو و بازگشت"
          submitButtonText="افزودن کاربر"
          isPending={isPending}
        />
      </RForm>
    </ResponsiveModal>
  );
};

export default CreateAdminUserModal;

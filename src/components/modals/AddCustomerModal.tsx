import { IconClose } from "icons";
import React from "react";
import { useForm } from "react-hook-form";
import Button from "st/components/Button";
import Combobox from "st/components/Form/Combobox/Combobox";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextAreaInput from "st/components/Form/TextAreaInput";
import TextInput from "st/components/Form/TextInput";
import { ResponsiveModal } from "st/components/Modal";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";

const AddCustomerModal = ({ ref }: { ref: ModalRefType }) => {
  const { isOpen, setIsOpen } = useModalController({ ref });
  const methods = useForm();
  const handleSubmit = () => {};
  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      desktopModalClassName="w-[550px]"
    >
      <RForm
        methods={methods}
        onSubmit={handleSubmit}
        className="gap-24x flex flex-col"
      >
        <div className="gap-4x flex justify-between">
          <div className="gap-2x flex flex-col">
            <h6 className="heading-b6">افزودن مشتری</h6>
            <p className="body-base">
              پرونده مشتری را در چند قدم کوتاه ثبت کنید
            </p>
          </div>
          <Button
            iconLeft={<IconClose />}
            color="ghost"
            shape="rounded"
            onPress={() => setIsOpen(false)}
            className="hidden sm:block"
          />
        </div>
        <div className="gap-24x flex flex-col sm:grid sm:grid-cols-2">
          <RField name="customerType" label="نوع مشتری" Component={Combobox} />
          <RField name="customerName" label="نام مشتری" Component={TextInput} />
          <RField
            name="phone"
            label="شماره تماس"
            Component={TextInput}
            number
            hasSeparator={false}
            maxLength={11}
          />
          <RField name="job" label="شغل" Component={Combobox} />
          <RField name="province" label="انتخاب استان" Component={Combobox} />
          <RField
            name="meetingMethod"
            label="انتخاب استان"
            Component={Combobox}
          />
          <RField
            name="description"
            Component={TextAreaInput}
            label="توضیح کوتاه ( اختیاری )"
            placeholder="هرگونه توضیح اضافه در ارتباط با این فرصت فروش را اینجا وارد کنید."
            className="col-span-2"
          />
        </div>
        <div className="pt-12x gap-16x border-border-subtle flex flex-col-reverse border-t border-dashed sm:flex-row">
          <Button
            color="ghost"
            className="w-full"
            onPress={() => setIsOpen(false)}
          >
            لغو و بازگشت
          </Button>
          <Button className="w-full">ثبت مشتری</Button>
        </div>
      </RForm>
    </ResponsiveModal>
  );
};

export default AddCustomerModal;

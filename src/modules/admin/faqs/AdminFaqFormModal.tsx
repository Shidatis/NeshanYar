"use client";
import ModalFooter from "@/components/modals/ModalFooter";
import ModalHeader from "@/components/modals/ModalHeader";
import { useForm } from "react-hook-form";
import Combobox from "st/components/Form/Combobox/Combobox";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextAreaInput from "st/components/Form/TextAreaInput";
import TextInput from "st/components/Form/TextInput";
import { ResponsiveModal } from "st/components/Modal";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";

const AdminFaqFormModal = ({ ref }: { ref: ModalRefType }) => {
  const { isOpen, setIsOpen, payload } = useModalController({ ref });

  const methods = useForm({});

  const handleSubmit = () => {};

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      modalClassName="w-[550px]"
    >
      <RForm
        methods={methods}
        className="gap-24x flex flex-col"
        onSubmit={handleSubmit}
      >
        <ModalHeader
          title="افزودن سوال متداول جدید"
          description="اطلاعات مورد نیاز را وارد کنید."
          onOpenChange={setIsOpen}
        />
        <div className="gap-16x grid ">
          <RField
            name="title"
            placeholder="سوال را واضح و کوتاه بنویسید"
            Component={TextInput}
          />
          <RField
            name="answer"
            Component={TextAreaInput}
            label="یک پاسخ کاربردی و قابل فهم وارد کنید"
            placeholder="یک پاسخ کاربردی و قابل فهم وارد کنید"
          />
          <div className="gap-16x flex flex-col sm:flex-row">
            <RField name="category" label="دسته‌بندی" Component={Combobox} />
            <RField name="showPlace" label="محل نمایش" Component={Combobox} />
          </div>
        </div>
        <ModalFooter onOpenChange={setIsOpen} submitButtonText="افزودن سوال" />
      </RForm>
    </ResponsiveModal>
  );
};

export default AdminFaqFormModal;

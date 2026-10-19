"use client";

import ModalHeader from "@/components/modals/ModalHeader";
import { useForm } from "react-hook-form";
import Button from "st/components/Button";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextAreaInput from "st/components/Form/TextAreaInput";
import TextInput from "st/components/Form/TextInput";
import { ResponsiveModal } from "st/components/Modal";
import { validators } from "st/constants/validators";
import { useModalController, type ModalRefType } from "st/hooks/ModalRef";
import { useToast } from "st/hooks/useToast";
import {
  TICKET_CATEGORY_LABEL,
  TICKET_PRIORITY_META,
  type TicketCategory,
  type TicketPriority,
} from "./ticket.types";

const CATEGORY_OPTIONS = Object.entries(TICKET_CATEGORY_LABEL).map(
  ([id, label]) => ({ id, label }),
);

const PRIORITY_OPTIONS = Object.entries(TICKET_PRIORITY_META).map(
  ([id, { label }]) => ({ id, label }),
);

type CreateTicketValues = {
  subject: string;
  category: TicketCategory | null;
  priority: TicketPriority | null;
  message: string;
};

const DEFAULT_VALUES: CreateTicketValues = {
  subject: "",
  category: null,
  priority: null,
  message: "",
};

/** مدال «ثبت تیکت جدید» — فعلا بدون API */
const CreateTicketModal = ({ ref }: { ref: ModalRefType }) => {
  const { showToast } = useToast();
  const methods = useForm<CreateTicketValues>({
    defaultValues: DEFAULT_VALUES,
  });
  const { isOpen, setIsOpen } = useModalController({
    ref,
    onOpen: () => methods.reset(DEFAULT_VALUES),
  });

  const handleSubmit = () => {
    showToast({
      type: "success",
      content: "تیکت شما با موفقیت ثبت شد",
      hasClose: true,
      duration: 2000,
    });
    setIsOpen(false);
    methods.reset(DEFAULT_VALUES);
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      modalName="create-ticket"
      desktopModalClassName="w-[480px] max-w-[92vw]"
    >
      <RForm
        methods={methods}
        onSubmit={handleSubmit}
        className="gap-24x flex flex-col"
      >
        <ModalHeader
          title="ثبت تیکت جدید"
          description="مشکل یا مسئله مورد نیاز به بررسی را برای ما ارسال کنید."
          onOpenChange={setIsOpen}
        />

        <RField
          name="subject"
          label="موضوع تیکت"
          Component={TextInput}
          placeholder="مثال: خطا هنگام بارگذاری svg"
          validate={validators.required}
        />
        <div className="gap-16x grid grid-cols-1 sm:grid-cols-2">
          <RField
            name="category"
            label="دسته‌بندی"
            Component={ComboboxById}
            items={CATEGORY_OPTIONS}
            placeholder="انتخاب دسته‌بندی"
            validate={validators.required}
            portal
          />
          <RField
            name="priority"
            label="اولویت"
            Component={ComboboxById}
            items={PRIORITY_OPTIONS}
            placeholder="انتخاب اولویت"
            validate={validators.required}
            portal
          />
        </div>
        <RField
          name="message"
          label="متن پیام"
          Component={TextAreaInput}
          rows={5}
          placeholder="شرح مسئله یا مورد نیاز به بررسی ..."
          validate={validators.required}
        />

        <div className="pt-12x gap-16x border-border-subtle flex flex-col-reverse border-t border-dashed sm:flex-row">
          <Button
            type="button"
            color="ghost"
            size="lg"
            className="w-full"
            onPress={() => setIsOpen(false)}
          >
            لغو و بازگشت
          </Button>
          <Button type="submit" size="lg" className="w-full">
            ارسال تیکت
          </Button>
        </div>
      </RForm>
    </ResponsiveModal>
  );
};

export default CreateTicketModal;

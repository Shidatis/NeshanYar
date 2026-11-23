"use client";

import ModalHeader from "@/components/modals/ModalHeader";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import Button from "st/components/Button";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextAreaInput from "st/components/Form/TextAreaInput";
import TextInput from "st/components/Form/TextInput";
import { ResponsiveModal } from "st/components/Modal";
import { GetApi, SendApi } from "st/constants/api";
import { AllTab } from "st/constants/tabular";
import { validators } from "st/constants/validators";
import { useApiMutation } from "st/hooks/useApi";
import { useModalController, type ModalRefType } from "st/hooks/ModalRef";
import {
  TICKET_CATEGORY_LABEL,
  TICKET_PRIORITY_META,
  type Ticket,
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
  body: string;
};

const DEFAULT_VALUES: CreateTicketValues = {
  subject: "",
  category: null,
  priority: "normal",
  body: "",
};

const CreateTicketModal = ({ ref }: { ref: ModalRefType }) => {
  const router = useRouter();
  const methods = useForm<CreateTicketValues>({
    defaultValues: DEFAULT_VALUES,
  });

  const { mutate: createTicket, isPending } = useApiMutation<
    { data: Ticket },
    CreateTicketValues
  >({
    url: SendApi.createTicket,
    method: "POST",
    successMessage: "تیکت با موفقیت ایجاد شد",
    invalidateQueries: [GetApi.tickets.key],
    onSuccess: (response) => {
      setIsOpen(false);
      methods.reset(DEFAULT_VALUES);
      if (response?.data?.id) {
        router.push(AllTab.ticketDetail.link(response.data.id));
      }
    },
  });

  const { isOpen, setIsOpen } = useModalController({
    ref,
    onOpen: () => methods.reset(DEFAULT_VALUES),
  });

  const handleSubmit = (values: CreateTicketValues) => {
    if (!values.category || !values.priority) return;
    
    createTicket({
      subject: values.subject,
      category: values.category,
      priority: values.priority,
      body: values.body,
    });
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
          name="body"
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
            isDisabled={isPending}
          >
            لغو و بازگشت
          </Button>
          <Button type="submit" size="lg" className="w-full" isDisabled={isPending}>
            {isPending ? "در حال ارسال..." : "ارسال تیکت"}
          </Button>
        </div>
      </RForm>
    </ResponsiveModal>
  );
};

export default CreateTicketModal;

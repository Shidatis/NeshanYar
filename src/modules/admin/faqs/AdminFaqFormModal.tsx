"use client";
import ModalFooter from "@/components/modals/ModalFooter";
import ModalHeader from "@/components/modals/ModalHeader";
import { useForm } from "react-hook-form";
import Button from "st/components/Button";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";
import MultiComboboxById from "st/components/Form/MultiCombobox/MultiComboboxById";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextAreaInput from "st/components/Form/TextAreaInput";
import TextInput from "st/components/Form/TextInput";
import { ResponsiveModal } from "st/components/Modal";
import LoadingSpinner from "st/components/LoadingSpinner";
import { GetApi, SendApi } from "st/constants/api";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { useApiMutation, useApiQuery } from "st/hooks/useApi";
import {
  ADMIN_DISPLAY_LOCATIONS,
  ADMIN_FAQ_CATEGORIES,
  getFaqLocationIds,
  type AdminFaq,
} from "./faq.meta";
import { validators } from "st/constants/validators";

const AdminFaqFormModal = ({ ref }: { ref: ModalRefType }) => {
  const { isOpen, close, payload: faqId } = useModalController<string>({ ref });
  const detailKey = GetApi.adminFaqDetail.key(faqId ?? "");
  const { data, isLoading, isError, refetch } = useApiQuery<{ data: AdminFaq }>(
    {
      url: GetApi.adminFaqDetail.url(faqId ?? ""),
      queryKey: detailKey,
      queryOptions: { enabled: isOpen && !!faqId },
    },
  );
  const isEdit = !!faqId;
  const { mutate, isPending } = useApiMutation<unknown, FaqFormValues>({
    url: isEdit ? SendApi.editOrDeleteFaq(faqId) : SendApi.createAdminFaq,
    method: isEdit ? "PATCH" : "POST",
    onSuccess: close,
    invalidateQueries: isEdit
      ? [GetApi.adminFaqs.key, detailKey]
      : [GetApi.adminFaqs.key],
  });
  const handleOpenChange = (open: boolean) => {
    if (!open && !isPending) close();
  };
  const title = isEdit ? "ویرایش سوال متداول" : "افزودن سوال متداول جدید";

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      modalName={title}
      desktopModalClassName="w-full max-w-[550px]"
    >
      <div className="gap-24x flex flex-col">
        <ModalHeader title={title} onOpenChange={handleOpenChange} />
        {isOpen &&
          (isEdit && isLoading ? (
            <LoadingSpinner />
          ) : isEdit && (isError || !data?.data) ? (
            <div className="gap-8x flex flex-col">
              <p role="alert">دریافت اطلاعات سوال امکان‌پذیر نبود.</p>
              <Button onPress={() => refetch()}>تلاش دوباره</Button>
              <Button color="ghost" onPress={close}>
                بستن
              </Button>
            </div>
          ) : (
            <AdminFaqForm
              key={faqId ?? "create"}
              faq={isEdit ? data?.data : undefined}
              onSubmit={(values) => {
                if (!isPending) mutate(values);
              }}
              onOpenChange={handleOpenChange}
              isPending={isPending}
            />
          ))}
      </div>
    </ResponsiveModal>
  );
};

type FaqFormValues = {
  question: string;
  answer: string;
  category: string | null;
  displayLocations: string[];
};

const AdminFaqForm = ({
  faq,
  onSubmit,
  onOpenChange,
  isPending,
}: {
  faq?: AdminFaq;
  onSubmit: (values: FaqFormValues) => void;
  onOpenChange: (open: boolean) => void;
  isPending: boolean;
}) => {
  const methods = useForm<FaqFormValues>({
    defaultValues: {
      question: faq?.question ?? "",
      answer: faq?.answer ?? "",
      category: faq?.category ?? null,
      displayLocations: getFaqLocationIds(faq?.displayLocations),
    },
  });

  return (
    <RForm
      methods={methods}
      className="gap-24x flex flex-col"
      onSubmit={onSubmit}
    >
      <div className="gap-16x grid ">
        <RField
          label="متن سوال"
          name="question"
          placeholder="سوال را واضح و کوتاه بنویسید"
          Component={TextInput}
          validate={validators.required}
        />
        <RField
          name="answer"
          Component={TextAreaInput}
          label="یک پاسخ کاربردی و قابل فهم وارد کنید"
          placeholder="یک پاسخ کاربردی و قابل فهم وارد کنید"
          validate={validators.required}
        />
        <div className="gap-16x flex flex-col sm:flex-row">
          <RField
            name="category"
            label="دسته‌بندی"
            Component={ComboboxById}
            items={ADMIN_FAQ_CATEGORIES}
            portal
            validate={validators.required}
          />
          <RField
            name="displayLocations"
            label="محل نمایش"
            Component={MultiComboboxById}
            items={ADMIN_DISPLAY_LOCATIONS}
            portal
            validate={validators.required}
          />
        </div>
      </div>
      <ModalFooter
        onOpenChange={onOpenChange}
        submitButtonText={faq ? "ذخیره تغییرات" : "افزودن سوال"}
        isPending={isPending}
      />
    </RForm>
  );
};

export default AdminFaqFormModal;

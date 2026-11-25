"use client";

import { useForm, useWatch } from "react-hook-form";
import Combobox, {
  type ComboOption,
} from "st/components/Form/Combobox/Combobox";
import CustomDatePicker from "st/components/Form/DatePicker/CustomDatePicker";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextAreaInput from "st/components/Form/TextAreaInput";
import TextInput from "st/components/Form/TextInput";
import { ResponsiveModal } from "st/components/Modal";
import { validators } from "st/constants/validators";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { useUserStore } from "st/store/user";
import ModalFooter from "../ModalFooter";
import ModalHeader from "../ModalHeader";
import {
  FOLLOW_UP_TYPES,
  RELATED_FIELD,
  getReminderOptions,
  type FollowUpTypeOption,
} from "./followUp.constants";
import {
  isSalesOpActionRelatedType,
  type CreateSalesOpActionBody,
} from "@/modules/dashboard/opportunity/opportunity.types";
import { useSalesOpActionRelatedOptions } from "@/modules/dashboard/opportunity/useSalesOpportunities";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";
import ComboboxData from "st/components/Form/ComboboxData";
import { GetApi } from "st/constants/api";

export type AddFollowUpForm = {
  title: string;
  followUpType: FollowUpTypeOption | null;
  followUpDate: string;
  related: ComboOption | null;
  note: string;
  reminder: ComboOption | null;
};

/** Optional payload of `ref.current.open()`; `values` prefill the form. */
export type AddFollowUpPayload = {
  values: Partial<AddFollowUpForm>;
};

export const toCreateSalesOpActionBody = (
  values: AddFollowUpForm,
  responsibleUserId: string,
): CreateSalesOpActionBody | undefined => {
  if (!values.followUpType) return undefined;
  return {
    title: values.title,
    type: values.followUpType.id,
    dueAt: values.followUpDate,
    responsibleUserId,
    ...(values.related?.id != null
      ? { relatedId: String(values.related.id) }
      : {}),
    ...(values.note ? { note: values.note } : {}),
    ...(values.reminder?.id != null
      ? { reminderMinutes: Number(values.reminder.id) }
      : {}),
  };
};

type Props = {
  ref: ModalRefType;
  opportunityId: string;
  isPending?: boolean;
  /** The parent closes the modal (`ref.current.close()`) once the request succeeds. */
  onSubmit?: (values: AddFollowUpForm) => void;
};

const NOTE_MAX = 1000;

const getDefaults = (reminder: ComboOption | null): AddFollowUpForm => ({
  title: "",
  followUpType: null,
  followUpDate: "",
  related: null,
  note: "",
  reminder,
});

/** مدال ثبت اقدام (پیگیری) */
const AddFollowUpModal = ({
  ref,
  opportunityId,
  isPending,
  onSubmit,
}: Props) => {
  const workspaceReminderMinutes = useUserStore(
    (s) => s.user?.activeWorkspace?.actionReminderMinutes,
  );
  const workspaceId = useUserStore((s) => s.user?.activeWorkspace?.id);

  const reminderOptions = getReminderOptions(workspaceReminderMinutes);
  const defaultReminder = reminderOptions.find((o) => o.isDefault) ?? null;

  const methods = useForm<AddFollowUpForm>({
    defaultValues: getDefaults(defaultReminder),
  });

  const { isOpen, close } = useModalController<AddFollowUpPayload>({
    ref,
    onOpen: (data) =>
      methods.reset({ ...getDefaults(defaultReminder), ...data?.values }),
  });

  const setIsOpen = (open: boolean) => {
    if (!open) close();
  };

  const note = useWatch({ control: methods.control, name: "note" });
  const noteLength = note?.length ?? 0;

  const followUpType = useWatch({
    control: methods.control,
    name: "followUpType",
  });
  const relatedType = isSalesOpActionRelatedType(followUpType?.id)
    ? followUpType.id
    : undefined;
  const relatedField = relatedType ? RELATED_FIELD[relatedType] : undefined;

  const { options: relatedOptions, isFetching: isFetchingRelated } =
    useSalesOpActionRelatedOptions(
      isOpen ? opportunityId : undefined,
      relatedType,
    );

  const handleSubmit = (values: AddFollowUpForm) => {
    onSubmit?.({
      ...values,
      title: values.title.trim(),
      note: values.note.trim(),
    });
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      desktopModalClassName="w-[516px] max-w-[92vw]"
      modalName="add-follow-up"
    >
      <RForm
        methods={methods}
        onSubmit={handleSubmit}
        className="gap-24x flex flex-col"
      >
        <ModalHeader
          title="ثبت اقدام جدید"
          description="اقدام جدید را اضافه کنید."
          onOpenChange={setIsOpen}
        />

        <div className="gap-16x grid grid-cols-1 sm:grid-cols-2">
          <RField
            name="title"
            label="عنوان"
            Component={TextInput}
            placeholder="مثلا: تغییر طرح به علت اشتباه در حروف"
            validate={validators.required}
            className="sm:col-span-2"
          />
          <RField
            name="followUpType"
            label="نوع پیگیری"
            Component={Combobox}
            items={FOLLOW_UP_TYPES}
            placeholder="نوع پیگیری را انتخاب کنید"
            validate={validators.required}
            onChange={() => methods.setValue("related", null)}
            portal
          />
          <RField
            name="followUpDate"
            label="تاریخ پیگیری"
            Component={CustomDatePicker}
            withTime
            placeholder="تاریخ را انتخاب کنید"
            validate={validators.required}
          />
          {relatedField && (
            <RField
              name="related"
              label={relatedField.label}
              Component={Combobox}
              items={relatedOptions}
              isLoading={isFetchingRelated}
              placeholder={relatedField.placeholder}
              className="sm:col-span-2"
              canSearch
              portal
            />
          )}
          <RField
            name="note"
            label="متن یادداشت"
            Component={TextAreaInput}
            rows={5}
            maxLength={NOTE_MAX}
            placeholder="متن مربوط به این یادداشت را اینجا وارد کنید"
            description={`${String(NOTE_MAX)} / ${String(noteLength)}`}
            className="sm:col-span-2"
          />
          <ComboboxData
            url={GetApi.workspaceMembers.url(workspaceId)}
            queryKey={GetApi.workspaceMembers.key(workspaceId)}
            datakey="data"
            id="userId"
            label="fullName"
            params={{
              joined: true,
            }}
          >
            <RField
              name="responsibleUserId"
              label="مسئول پیگیری"
              Component={ComboboxById}
              className="sm:col-span-2"
              canSearch
            />
          </ComboboxData>
          <RField
            name="reminder"
            label="چند دقیقه قبل از سررسید اقدام یادآوری فرستاده شود؟"
            Component={Combobox}
            items={reminderOptions}
            hasClear={false}
            className="sm:col-span-2"
            portal
          />
        </div>

        <ModalFooter
          onOpenChange={setIsOpen}
          submitButtonText="ثبت اقدام"
          cancelButtonText="لغو و بازگشت"
          isPending={isPending}
        />
      </RForm>
    </ResponsiveModal>
  );
};

export default AddFollowUpModal;

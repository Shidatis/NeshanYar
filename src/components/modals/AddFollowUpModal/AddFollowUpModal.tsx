"use client";

import { useForm, useWatch } from "react-hook-form";
import Combobox, {
  type ComboOption,
} from "st/components/Form/Combobox/Combobox";
import Checkbox from "st/components/Form/Checkbox";
import CustomDatePicker from "st/components/Form/DatePicker/CustomDatePicker";
import FileInput from "st/components/Form/FileUpload/FileInput";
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
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";
import {
  FOLLOW_UP_TYPES,
  RELATED_FIELD,
  getReminderOptions,
  type FollowUpTypeOption,
} from "./followUp.constants";
import {
  isSalesOpActionRelatedType,
  type ActionAttachment,
  type CreateSalesOpActionBody,
} from "@/modules/dashboard/opportunity/opportunity.types";
import { useSalesOpActionRelatedOptions } from "@/modules/dashboard/opportunity/useSalesOpportunities";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";
import ComboboxData from "st/components/Form/ComboboxData";
import { GetApi } from "st/constants/api";

export type AddFollowUpForm = {
  title: string;
  followUpType: FollowUpTypeOption | null;
  attachment: ActionAttachment | null;
  related: ComboOption | null;
  note: string;
  needsFollowUp: boolean;
  responsibleUserId: string | null;
  followUpDate: string;
  reminder: ComboOption | null;
};

/** Optional payload of `ref.current.open()`; `values` prefill the form. */
export type AddFollowUpPayload = {
  values: Partial<AddFollowUpForm>;
};

export const toCreateSalesOpActionBody = (
  values: AddFollowUpForm,
  fallbackResponsibleUserId?: string,
): CreateSalesOpActionBody | undefined => {
  if (!values.followUpType) return undefined;

  const responsibleUserId =
    (values.responsibleUserId != null
      ? String(values.responsibleUserId)
      : undefined) || fallbackResponsibleUserId;

  return {
    title: values.title,
    type: values.followUpType.id,
    needsFollowUp: values.needsFollowUp,
    ...(values.related?.id != null
      ? { relatedId: String(values.related.id) }
      : {}),
    ...(values.note ? { note: values.note } : {}),
    ...(values.attachment ? { attachments: [values.attachment] } : {}),
    ...(values.needsFollowUp
      ? {
          ...(values.followUpDate ? { dueAt: values.followUpDate } : {}),
          ...(responsibleUserId ? { responsibleUserId } : {}),
          ...(values.reminder?.id != null
            ? { reminderMinutes: Number(values.reminder.id) }
            : {}),
        }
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

const getDefaults = (
  reminder: ComboOption | null,
  responsibleUserId: string | null,
): AddFollowUpForm => ({
  title: "",
  followUpType: null,
  attachment: null,
  related: null,
  note: "",
  needsFollowUp: false,
  responsibleUserId,
  followUpDate: "",
  reminder,
});

/** مدال ثبت اقدام (پیگیری) */
const AddFollowUpModal = ({
  ref,
  opportunityId,
  isPending,
  onSubmit,
}: Props) => {
  const { canOperate } = usePlanAccess();
  const canWriteCrm = canOperate("crm");
  const workspaceReminderMinutes = useUserStore(
    (s) => s.user?.activeWorkspace?.actionReminderMinutes,
  );
  const workspaceId = useUserStore((s) => s.user?.activeWorkspace?.id);
  const currentUserId = useUserStore((s) => s.user?.id ?? null);

  const reminderOptions = getReminderOptions(workspaceReminderMinutes);
  const defaultReminder = reminderOptions.find((o) => o.isDefault) ?? null;

  const methods = useForm<AddFollowUpForm>({
    defaultValues: getDefaults(defaultReminder, currentUserId),
  });

  const { isOpen, close } = useModalController<AddFollowUpPayload>({
    ref,
    onOpen: (data) =>
      methods.reset({
        ...getDefaults(defaultReminder, currentUserId),
        ...data?.values,
      }),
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
  const needsFollowUp = useWatch({
    control: methods.control,
    name: "needsFollowUp",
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

        <div className="gap-16x grid grid-cols-1">
          <RField
            name="title"
            label="عنوان"
            Component={TextInput}
            placeholder="مثلا: تغییر طرح به علت اشتباه در حروف"
            validate={validators.required}
          />
          <RField
            name="followUpType"
            label="نوع اقدام"
            Component={Combobox}
            items={FOLLOW_UP_TYPES}
            placeholder="نوع اقدام را انتخاب کنید"
            validate={validators.required}
            onChange={() => methods.setValue("related", null)}
            portal
          />
          {relatedField && (
            <RField
              name="related"
              label={relatedField.label}
              Component={Combobox}
              items={relatedOptions}
              isLoading={isFetchingRelated}
              placeholder={relatedField.placeholder}
              canSearch
              portal
            />
          )}
          <RField
            name="attachment"
            label="بارگذاری فایل"
            Component={FileInput}
            buttonText="بارگذاری فایل"
            placeholder="فایل مورد نظر خود را بارگذاری کنید."
            restType="product"
            slug="/upload/file"
            dividerAxis="vertical"
            showImage={false}
            fullData
            className="[&>div:empty]:hidden"
          />
          <RField
            name="note"
            label="متن یادداشت"
            Component={TextAreaInput}
            rows={5}
            maxLength={NOTE_MAX}
            placeholder="متن مربوط به این یادداشت را اینجا وارد کنید."
            description={`${String(noteLength)} / ${String(NOTE_MAX)}`}
          />
          <RField
            name="needsFollowUp"
            label="این اقدام نیاز به پیگیری دارد."
            Component={Checkbox}
          />
          {needsFollowUp ? (
            <>
              <div className="gap-16x flex flex-col sm:flex-row">
                <ComboboxData
                  url={GetApi.workspaceMembers.url(workspaceId)}
                  queryKey={GetApi.workspaceMembers.key(workspaceId)}
                  datakey="data"
                  id="userId"
                  label="fullName"
                  params={{
                    joined: true,
                  }}
                  fetchFirst
                >
                  <RField
                    name="responsibleUserId"
                    label="مسئول پیگیری"
                    Component={ComboboxById}
                    canSearch
                    portal
                  />
                </ComboboxData>
                <RField
                  name="followUpDate"
                  label="تاریخ"
                  Component={CustomDatePicker}
                  withTime
                  placeholder="تاریخ را انتخاب کنید"
                  hasClear
                />
              </div>
              <RField
                name="reminder"
                label="چند دقیقه قبل از سررسید اقدام یادآوری فرستاده شود؟"
                Component={Combobox}
                items={reminderOptions}
                hasClear={false}
                portal
              />
            </>
          ) : null}
        </div>

        <ModalFooter
          onOpenChange={setIsOpen}
          submitButtonText="ثبت اقدام"
          cancelButtonText="لغو و بازگشت"
          isPending={isPending}
          planLocked={!canWriteCrm} planFeature="crm"
        />
      </RForm>
    </ResponsiveModal>
  );
};

export default AddFollowUpModal;

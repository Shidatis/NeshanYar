import { useForm, useWatch } from "react-hook-form";
import Button from "st/components/Button";
import Checkbox from "st/components/Form/Checkbox";
import Combobox, {
  type ComboOption,
} from "st/components/Form/Combobox/Combobox";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";
import ComboboxData from "st/components/Form/ComboboxData";
import CustomDatePicker from "st/components/Form/DatePicker/CustomDatePicker";
import FileInput from "st/components/Form/FileUpload/FileInput";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextAreaInput from "st/components/Form/TextAreaInput";
import { GetApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { useUserStore } from "st/store/user";
import { getReminderOptions } from "@/components/modals/AddFollowUpModal/followUp.constants";
import {
  AccentBox,
  HintBox,
  StepFooter,
} from "../FollowUpModalParts";

const NOTE_MAX = 1000;

type ConversationForm = {
  note: string;
  fileUrl: string | null;
  needsFollowUp: boolean;
  responsibleUserId: string | null;
  followUpDate: string;
  reminder: ComboOption | null;
};

export type ConversationFormSubmit = {
  note: string;
  fileUrl?: string;
  needsFollowUp: boolean;
  responsibleUserId?: string;
  dueAt?: string;
  reminderMinutes?: number;
};

type Props = {
  owner?: ComboOption;
  onSubmit: (values: ConversationFormSubmit) => void;
  onBack: () => void;
  isSubmitting: boolean;
};

/** فرم ثبت مکالمه بعد از «ثبت مکالمه جدید» */
const ConversationFormStep = ({
  owner,
  onSubmit,
  onBack,
  isSubmitting,
}: Props) => {
  const workspaceId = useUserStore((s) => s.user?.activeWorkspace?.id);
  const currentUserId = useUserStore((s) => s.user?.id ?? null);
  const workspaceReminderMinutes = useUserStore(
    (s) => s.user?.activeWorkspace?.actionReminderMinutes,
  );
  const reminderOptions = getReminderOptions(workspaceReminderMinutes);
  const defaultReminder = reminderOptions.find((o) => o.isDefault) ?? null;

  const methods = useForm<ConversationForm>({
    defaultValues: {
      note: "",
      fileUrl: null,
      needsFollowUp: false,
      responsibleUserId:
        owner?.id != null ? String(owner.id) : (currentUserId ?? null),
      followUpDate: "",
      reminder: defaultReminder,
    },
  });

  const note = useWatch({ control: methods.control, name: "note" });
  const needsFollowUp = useWatch({
    control: methods.control,
    name: "needsFollowUp",
  });
  const noteLength = note?.length ?? 0;

  return (
    <RForm
      methods={methods}
      onSubmit={(values) => {
        onSubmit({
          note: values.note.trim(),
          needsFollowUp: values.needsFollowUp,
          ...(values.fileUrl ? { fileUrl: values.fileUrl } : {}),
          ...(values.needsFollowUp
            ? {
                responsibleUserId: String(values.responsibleUserId),
                dueAt: values.followUpDate,
                ...(values.reminder?.id != null
                  ? { reminderMinutes: Number(values.reminder.id) }
                  : {}),
              }
            : {}),
        });
      }}
      className="gap-24x flex flex-col"
    >
      <HintBox
        title="مشتری پاسخ داد"
        description="فقط اقدام بعدی مرتبط را مشخص کنید."
      />
      <AccentBox className="p-16x rounded-12r">
        پیگیری بعدی شما در جزئیات فرصت‌فروش مورد نظر قابل مدیریت و مشاهده است.
      </AccentBox>

      <RField
        name="note"
        label="متن مکالمه"
        Component={TextAreaInput}
        rows={5}
        maxLength={NOTE_MAX}
        placeholder="متن مربوط به این یادداشت را اینجا وارد کنید."
        description={`${String(noteLength)} / ${String(NOTE_MAX)}`}
        validate={validators.required}
      />
      <RField
        name="fileUrl"
        label="بارگذاری فایل"
        Component={FileInput}
        buttonText="بارگذاری فایل"
        placeholder="فایل مورد نظر خود را بارگذاری کنید."
        restType="product"
        slug="/upload/file"
        dividerAxis="vertical"
        showImage={false}
        className="[&>div:empty]:hidden"
      />
      <RField
        name="needsFollowUp"
        label="نیاز به پیگیری مجدد دارد"
        Component={Checkbox}
      />
      {needsFollowUp ? (
        <>
          <ComboboxData
            url={GetApi.workspaceMembers.url(workspaceId)}
            queryKey={GetApi.workspaceMembers.key(workspaceId)}
            datakey="data"
            id="userId"
            label="fullName"
            params={{ joined: true }}
          >
            <RField
              name="responsibleUserId"
              label="مسئول پیگیری"
              Component={ComboboxById}
              canSearch
              portal
              validate={validators.required}
            />
          </ComboboxData>
          <RField
            name="followUpDate"
            label="تاریخ"
            Component={CustomDatePicker}
            withTime
            placeholder="تاریخ را انتخاب کنید"
            validate={validators.required}
          />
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

      <StepFooter onBack={onBack}>
        <Button type="submit" className="w-full" isPending={isSubmitting}>
          ثبت مکالمه دلخواه
        </Button>
      </StepFooter>
    </RForm>
  );
};

export default ConversationFormStep;

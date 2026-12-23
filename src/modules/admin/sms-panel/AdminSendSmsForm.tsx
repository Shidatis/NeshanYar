"use client";

import { IconAdd } from "icons";
import { useRef } from "react";
import { useForm, useWatch } from "react-hook-form";
import Button from "st/components/Button";
import Combobox, {
  type ComboOption,
} from "st/components/Form/Combobox/Combobox";
import CustomDatePicker from "st/components/Form/DatePicker/CustomDatePicker";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextAreaInput from "st/components/Form/TextAreaInput";
import TextInput from "st/components/Form/TextInput";
import { GetApi, SendApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { useApiMutation } from "st/hooks/useApi";
import { formatNumber } from "st/utils/parser";
import { toJalali } from "st/utils/utils";
import SmsSectionHeader from "@/modules/dashboard/sms-panel/SmsSectionHeader";
import {
  formatCost,
  toApiMessage,
  toDisplayMessage,
  toDisplayToken,
} from "@/modules/dashboard/sms-panel/smsCampaign.types";
import {
  ADMIN_GROUP_DEFAULT_MESSAGES,
  NEWLY_REGISTERED_GROUP,
} from "./adminCustomerGroups.mock";
import type {
  CreateAdminSmsCampaignBody,
  CreateAdminSmsCampaignResponse,
  PreviewAdminSmsAudienceBody,
} from "./adminSmsCampaign.types";
import {
  useAdminSmsAudiencePreview,
  useAdminSmsOptions,
} from "./useAdminSmsPanel";
import { partsPerRecipient } from "@/modules/dashboard/sms-panel/smsParts";

const SCHEDULE_OPTIONS: ComboOption[] = [
  { id: "now", label: "ارسال در همین لحظه" },
  { id: "scheduled", label: "ارسال در زمان مشخص" },
];

type AdminSendSmsFormValues = {
  title: string;
  customerGroup: ComboOption | null;
  message: string;
  schedule: ComboOption | null;
  scheduledAt: string;
};

const DEFAULT_VALUES: AdminSendSmsFormValues = {
  title: "",
  customerGroup: null,
  message: "",
  schedule: SCHEDULE_OPTIONS[0] ?? null,
  scheduledAt: "",
};

const isScheduledOption = (option?: ComboOption | null) =>
  option?.id === "scheduled";

const toPreviewBody = (
  group: ComboOption | null,
  message: string,
  tokens: { token: string; label: string }[],
): PreviewAdminSmsAudienceBody | undefined => {
  if (!group) return undefined;
  const body = toApiMessage(message.trim(), tokens);
  return {
    group: String(group.id),
    ...(body ? { body } : {}),
  };
};

const formatPreviewValue = (value?: number | null) =>
  value == null ? undefined : formatNumber(value, "en");

const AdminSendSmsForm = () => {
  const messageFieldRef = useRef<HTMLDivElement>(null);
  const methods = useForm<AdminSendSmsFormValues>({
    defaultValues: DEFAULT_VALUES,
  });
  const { control, getValues, setValue } = methods;
  const { groups, tokens } = useAdminSmsOptions();

  const [customerGroup, schedule, scheduledAt, message] = useWatch({
    control,
    name: ["customerGroup", "schedule", "scheduledAt", "message"],
  });
  const isScheduled = isScheduledOption(schedule);
  const preview = useAdminSmsAudiencePreview(
    toPreviewBody(customerGroup, message ?? "", tokens),
  );
  const perRecipientParts = partsPerRecipient(
    preview?.totalParts,
    preview?.recipientCount,
  );

  const { mutate: createCampaign, isPending: isSending } = useApiMutation<
    CreateAdminSmsCampaignResponse,
    CreateAdminSmsCampaignBody
  >({
    url: SendApi.adminSmsPanelCampaigns,
    invalidateQueries: [
      GetApi.adminSmsPanelSummary.key,
      GetApi.adminSmsPanelCampaigns.key,
    ],
    onSuccess: () => {
      methods.reset(DEFAULT_VALUES);
    },
  });

  const applyGroupMessage = (option: ComboOption | null) => {
    const groupKey = option ? String(option.id) : "";
    if (groupKey === NEWLY_REGISTERED_GROUP) {
      setValue("message", "", { shouldDirty: true, shouldValidate: true });
      return;
    }
    const text = ADMIN_GROUP_DEFAULT_MESSAGES[groupKey];
    if (typeof text === "string") {
      setValue("message", text, { shouldDirty: true, shouldValidate: true });
    }
  };

  const insertToken = (token: string) => {
    const textarea = messageFieldRef.current?.querySelector("textarea");
    const currentMessage = getValues("message");
    const start = textarea?.selectionStart ?? currentMessage.length;
    const end = textarea?.selectionEnd ?? currentMessage.length;
    setValue(
      "message",
      currentMessage.slice(0, start) + token + currentMessage.slice(end),
      {
        shouldDirty: true,
        shouldValidate: true,
      },
    );

    const caret = start + token.length;
    requestAnimationFrame(() => {
      textarea?.focus();
      textarea?.setSelectionRange(caret, caret);
    });
  };

  const handleScheduleChange = (option: ComboOption | null) => {
    if (!isScheduledOption(option)) setValue("scheduledAt", "");
  };

  const handleSubmit = (values: AdminSendSmsFormValues) => {
    if (!values.customerGroup) return;
    createCampaign({
      group: String(values.customerGroup.id),
      title: values.title.trim(),
      body: toApiMessage(values.message.trim(), tokens),
      scheduledAt: isScheduledOption(values.schedule)
        ? values.scheduledAt
        : undefined,
    });
  };

  const summary = [
    { label: "گروه مشتریان", value: customerGroup?.label },
    {
      label: "زمان‌بندی ارسال",
      value:
        isScheduled && scheduledAt
          ? toJalali(scheduledAt, true)
          : schedule?.label,
    },
    {
      label: "مجموع مشتریان فیلتر شده",
      value:
        customerGroup && preview?.recipientCount !== undefined
          ? `${formatNumber(preview.recipientCount, "en")} مشتری`
          : undefined,
    },
    {
      label: "مشتری بدون شماره موبایل معتبر",
      value: formatPreviewValue(preview?.skippedWithoutPhone),
    },
    {
      label: "تعداد بخش",
      value: formatPreviewValue(preview?.totalParts),
    },
    {
      label: "هزینه",
      value:
        preview?.costToman == null ? undefined : formatCost(preview.costToman),
    },
  ];

  return (
    <RForm
      methods={methods}
      onSubmit={handleSubmit}
      className="border-border-subtle rounded-12r p-16x md:p-24x gap-24x flex flex-col md:border"
    >
      <SmsSectionHeader
        title="ارسال پیامک جدید"
        description="گیرنده‌ها را انتخاب کنید، پیام را بنویسید و پیش از ارسال بررسی کنید."
      />

      <div className="gap-16x lg:gap-24x grid grid-cols-1 lg:grid-cols-2 lg:items-start">
        <div className="bg-surface-default rounded-8r p-16x gap-16x flex flex-col">
          <RField
            name="title"
            label="عنوان ارسال"
            Component={TextInput}
            placeholder="عنوان ارسال را وارد کنید"
            validate={validators.required}
          />
          <RField
            name="customerGroup"
            label="گروه مشتریان"
            Component={Combobox}
            items={groups}
            hasClear={false}
            onChange={applyGroupMessage}
            validate={validators.required}
            portal
          />
          <div ref={messageFieldRef}>
            <RField
              name="message"
              label="متن پیامک"
              Component={TextAreaInput}
              rows={6}
              placeholder="متن پیام را بنویسید"
              validate={validators.required}
            />
          </div>
          <div className="gap-12x md:gap-8x flex flex-wrap">
            {tokens.map((item) => (
              <Button
                key={item.token}
                type="button"
                variant="outlined"
                size="md"
                iconLeft={<IconAdd className="shrink-0" />}
                className="max-md:first:order-last"
                onPress={() => insertToken(toDisplayToken(item))}
              >
                {item.label}
              </Button>
            ))}
          </div>
        </div>

        <div className="border-border-subtle rounded-8r p-16x gap-16x flex flex-col border">
          <RField
            name="schedule"
            label="زمان‌بندی ارسال"
            Component={Combobox}
            items={SCHEDULE_OPTIONS}
            hasClear={false}
            onChange={handleScheduleChange}
            portal
          />
          {isScheduled && (
            <RField
              name="scheduledAt"
              label="تاریخ و ساعت ارسال"
              Component={CustomDatePicker}
              withTime
              placeholder="تاریخ و ساعت را انتخاب کنید"
              validate={validators.required}
            />
          )}

          <div className="bg-surface-brandSubtle rounded-8r p-12x gap-12x flex flex-col">
            <dl className="gap-12x flex flex-col">
              {summary.map(({ label, value }) => (
                <div key={label} className="gap-4x flex flex-col">
                  <div className="gap-4x sm:gap-16x flex flex-col sm:flex-row sm:items-center sm:justify-between">
                    <dt className="body-base text-font-default">{label}</dt>
                    <dd className="body-base text-font-brand">{value ?? "—"}</dd>
                  </div>
                  {label === "تعداد بخش" ? (
                    <p className="caption-md text-font-neutral">
                      {perRecipientParts == null
                        ? "جمع بخش پیامک همه گیرنده‌هاست."
                        : `به ازای هر نفر ${formatNumber(perRecipientParts, "en")} بخش. این عدد جمع همه گیرنده‌هاست.`}
                    </p>
                  ) : null}
                </div>
              ))}
            </dl>
            {preview?.sampleMessage ? (
              <p className="caption-md text-font-neutral whitespace-pre-line">
                {toDisplayMessage(preview.sampleMessage, tokens)}
              </p>
            ) : null}
          </div>

          <Button
            type="submit"
            isPending={isSending}
            className="w-full md:w-auto md:self-start"
          >
            تایید و ارسال پیامک
          </Button>
        </div>
      </div>
    </RForm>
  );
};

export default AdminSendSmsForm;

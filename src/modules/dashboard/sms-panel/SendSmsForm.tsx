"use client";

import { IconAdd } from "icons";
import { useRef } from "react";
import { useForm, useWatch } from "react-hook-form";
import Button from "st/components/Button";
import Combobox, {
  type ComboOption,
} from "st/components/Form/Combobox/Combobox";
import ComboboxData from "st/components/Form/ComboboxData";
import CustomDatePicker from "st/components/Form/DatePicker/CustomDatePicker";
import MultiCombobox from "st/components/Form/MultiCombobox/MultiCombobox";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextAreaInput from "st/components/Form/TextAreaInput";
import { GetApi } from "st/constants/api";
import { statusOptions } from "st/constants/constants";
import { validators } from "st/constants/validators";
import { useToast } from "st/hooks/useToast";
import { formatNumber } from "st/utils/parser";
import { toJalali } from "st/utils/utils";
import {
  MANUAL_CUSTOMER_GROUP_ID,
  MOCK_SMS_CUSTOMER_GROUPS,
  MOCK_SMS_TEMPLATES,
  type SmsCustomerGroup,
} from "./smsPanel.mock";
import SmsSectionHeader from "./SmsSectionHeader";
import type { SmsCampaignDraft, SmsSendResult } from "./smsCampaign.types";

const NEW_MESSAGE_TEMPLATE: ComboOption = {
  id: "new",
  label: "نوشتن پیام جدید",
};

const TEMPLATE_OPTIONS: ComboOption[] = [
  NEW_MESSAGE_TEMPLATE,
  ...MOCK_SMS_TEMPLATES,
];

const SCHEDULE_OPTIONS: ComboOption[] = [
  { id: "now", label: "ارسال در همین لحظه" },
  { id: "scheduled", label: "ارسال در زمان مشخص" },
];

const MESSAGE_TOKENS = [
  { label: "نام کسب و کار شما", token: "{نام کسب‌وکار}" },
  { label: "نام مشتری", token: "{نام مشتری}" },
  { label: "لینک", token: "{لینک}" },
];

type SendSmsFormValues = {
  template: ComboOption | null;
  message: string;
  customerGroup: SmsCustomerGroup | null;
  /** Only for the manual group */
  customers: ComboOption[];
  customerStatus: ComboOption | null;
  schedule: ComboOption | null;
  scheduledAt: string;
};

const DEFAULT_VALUES: SendSmsFormValues = {
  template: NEW_MESSAGE_TEMPLATE,
  message: "",
  customerGroup: MOCK_SMS_CUSTOMER_GROUPS[0] ?? null,
  customers: [],
  customerStatus:
    statusOptions.find((option) => option.id === "active") ?? null,
  schedule: SCHEDULE_OPTIONS[0] ?? null,
  scheduledAt: "",
};

/** Customer name with a muted phone (`primaryPhone`, as in the customers table) on the end side */
const renderCustomerOption = (item: ComboOption) => (
  <span className="gap-8x flex min-w-0 flex-1 items-center justify-between">
    <span className="truncate">{item.label}</span>
    {typeof item.primaryPhone === "string" && item.primaryPhone && (
      <span dir="ltr" className="shrink-0 opacity-70">
        {item.primaryPhone}
      </span>
    )}
  </span>
);

const isScheduledOption = (option?: ComboOption | null) =>
  option?.id === "scheduled";

const isManualGroup = (group?: SmsCustomerGroup | null) =>
  group?.id === MANUAL_CUSTOMER_GROUP_ID;

const getRecipientCount = ({
  customerGroup,
  customers,
}: Pick<SendSmsFormValues, "customerGroup" | "customers">) =>
  isManualGroup(customerGroup) ? customers.length : (customerGroup?.count ?? 0);

const CAMPAIGN_NAME_LENGTH = 40;

/** Template label, or the start of a hand-written message */
const getCampaignName = ({ template, message }: SendSmsFormValues) => {
  if (template && template.id !== NEW_MESSAGE_TEMPLATE.id) return template.label;
  const text = message.trim();
  return text.length > CAMPAIGN_NAME_LENGTH
    ? `${text.slice(0, CAMPAIGN_NAME_LENGTH)}…`
    : text;
};

const toCampaignDraft = (values: SendSmsFormValues): SmsCampaignDraft => ({
  name: getCampaignName(values),
  audience: values.customerGroup?.label ?? "",
  audienceCount: getRecipientCount(values),
  message: values.message.trim(),
});

type Props = {
  /** Starts sending; resolves when the send completes or is canceled. */
  onSendNow: (draft: SmsCampaignDraft) => Promise<SmsSendResult>;
  onSchedule: (draft: SmsCampaignDraft) => void;
};

/** فرم «ارسال پیامک جدید» — فعلا بدون API */
const SendSmsForm = ({ onSendNow, onSchedule }: Props) => {
  const { showToast } = useToast();
  const messageFieldRef = useRef<HTMLDivElement>(null);

  const methods = useForm<SendSmsFormValues>({ defaultValues: DEFAULT_VALUES });
  const { control, getValues, setValue } = methods;

  const [customerGroup, customers, customerStatus, schedule, scheduledAt] =
    useWatch({
      control,
      name: [
        "customerGroup",
        "customers",
        "customerStatus",
        "schedule",
        "scheduledAt",
      ],
    });
  const isScheduled = isScheduledOption(schedule);
  const isManual = isManualGroup(customerGroup);
  const recipientCount = getRecipientCount({ customerGroup, customers });

  const applyTemplate = (option: ComboOption | null) => {
    if (typeof option?.text === "string") {
      setValue("message", option.text, { shouldValidate: true });
    }
  };

  /** توکن را جای نشانگر متن (یا به‌جای متن انتخاب‌شده) درج می‌کند. */
  const insertToken = (token: string) => {
    const textarea = messageFieldRef.current?.querySelector("textarea");
    const message = getValues("message");
    const start = textarea?.selectionStart ?? message.length;
    const end = textarea?.selectionEnd ?? message.length;
    setValue("message", message.slice(0, start) + token + message.slice(end), {
      shouldDirty: true,
      shouldValidate: true,
    });

    const caret = start + token.length;
    requestAnimationFrame(() => {
      textarea?.focus();
      textarea?.setSelectionRange(caret, caret);
    });
  };

  const handleCustomerGroupChange = (group: SmsCustomerGroup | null) => {
    if (!isManualGroup(group)) setValue("customers", []);
  };

  const handleScheduleChange = (option: ComboOption | null) => {
    if (!isScheduledOption(option)) setValue("scheduledAt", "");
  };

  const handleSubmit = async (values: SendSmsFormValues) => {
    const draft = toCampaignDraft(values);

    if (isScheduledOption(values.schedule)) {
      onSchedule({ ...draft, scheduledAt: values.scheduledAt });
      showToast({
        type: "success",
        content: "ارسال پیامک با موفقیت زمان‌بندی شد",
        hasClose: true,
        duration: 2000,
      });
      methods.reset(DEFAULT_VALUES);
      return;
    }

    // Keep the values after a cancel so the campaign can be adjusted and resent.
    if ((await onSendNow(draft)) === "completed") methods.reset(DEFAULT_VALUES);
  };

  const summary = [
    { label: "گروه مشتریان", value: customerGroup?.label },
    { label: "وضعیت مشتری", value: customerStatus?.label },
    {
      label: "زمان‌بندی ارسال",
      value:
        isScheduled && scheduledAt
          ? toJalali(scheduledAt, true)
          : schedule?.label,
    },
    {
      label: "مجموع مشتریان فیلتر شده",
      value: customerGroup
        ? `${formatNumber(recipientCount)} مشتری`
        : undefined,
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
            name="template"
            label="قالب پیامک"
            Component={Combobox}
            items={TEMPLATE_OPTIONS}
            hasClear={false}
            onChange={applyTemplate}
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
            {MESSAGE_TOKENS.map(({ label, token }) => (
              <Button
                key={token}
                variant="outlined"
                size="md"
                iconLeft={<IconAdd className="shrink-0" />}
                // Mobile: the longest chip wraps to its own row (per design).
                className="max-md:first:order-last"
                onPress={() => insertToken(token)}
              >
                {label}
              </Button>
            ))}
          </div>
        </div>

        <div className="border-border-subtle rounded-8r p-16x gap-16x flex flex-col border">
          <div className="gap-16x grid grid-cols-1 md:grid-cols-2">
            <RField
              name="customerGroup"
              label={
                <>
                  <span className="md:hidden">ارسال به</span>
                  <span className="max-md:hidden">گروه مشتریان</span>
                </>
              }
              Component={Combobox}
              items={MOCK_SMS_CUSTOMER_GROUPS}
              hasClear={false}
              onChange={handleCustomerGroupChange}
              portal
            />
            <RField
              name="customerStatus"
              label="وضعیت مشتری"
              Component={Combobox}
              items={statusOptions}
              hasClear={false}
              className="max-md:order-first"
              portal
            />
            {isManual && (
              <ComboboxData
                url={GetApi.customers.url}
                queryKey={GetApi.customers.key}
                datakey="data.items"
                label="fullName"
                hasPagination
              >
                <RField
                  name="customers"
                  label="انتخاب مشتریان"
                  Component={MultiCombobox}
                  renderItem={renderCustomerOption}
                  placeholder="مشتریان را انتخاب کنید"
                  validate={validators.required}
                  className="md:col-span-2"
                  canSearch
                />
              </ComboboxData>
            )}
            <RField
              name="schedule"
              label="زمان‌بندی ارسال"
              Component={Combobox}
              items={SCHEDULE_OPTIONS}
              hasClear={false}
              onChange={handleScheduleChange}
              className="md:col-span-2"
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
                className="md:col-span-2"
              />
            )}
          </div>

          <dl className="bg-surface-brandSubtle rounded-8r p-12x gap-12x flex flex-col">
            {summary.map(({ label, value }) => (
              <div
                key={label}
                className="gap-4x sm:gap-16x flex flex-col sm:flex-row sm:items-center sm:justify-between"
              >
                <dt className="body-base text-font-default">{label}</dt>
                <dd className="body-base text-font-brand">{value ?? "—"}</dd>
              </div>
            ))}
          </dl>

          <Button type="submit" className="w-full md:w-auto md:self-start">
            تایید و ارسال پیامک
          </Button>
        </div>
      </div>
    </RForm>
  );
};

export default SendSmsForm;

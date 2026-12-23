"use client";

import { IconAdd } from "icons";
import { useRef, useState } from "react";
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
import TextInput from "st/components/Form/TextInput";
import { GetApi, SendApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { useModalRef } from "st/hooks/ModalRef";
import { useApiMutation } from "st/hooks/useApi";
import { useToast } from "st/hooks/useToast";
import { formatNumber } from "st/utils/parser";
import { toJalali } from "st/utils/utils";
import SmsSectionHeader from "./SmsSectionHeader";
import SmsSendingModal from "./SmsSendingModal";
import { MOCK_SMS_TEMPLATES } from "./smsTemplates.mock";
import {
  MANUAL_GROUP,
  formatCost,
  toApiMessage,
  toDisplayToken,
  type CreateSmsCampaignBody,
  type SmsAudienceBody,
  type SmsAudiencePreviewBody,
  type SmsToken,
} from "./smsCampaign.types";
import { useSmsAudiencePreview, useSmsOptions } from "./useSmsPanel";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";
import { useNotifyPlanLock } from "@/modules/dashboard/subscription/planLockNotice";
import { partsPerRecipient } from "./smsParts";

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

type SendSmsFormValues = {
  title: string;
  template: ComboOption | null;
  message: string;
  customerGroup: ComboOption | null;
  /** Only for the manual group */
  customers: ComboOption[];
  customerStatus: ComboOption | null;
  schedule: ComboOption | null;
  scheduledAt: string;
};

/** Groups/statuses load from the API, so neither is preselected. */
const DEFAULT_VALUES: SendSmsFormValues = {
  title: "",
  template: NEW_MESSAGE_TEMPLATE,
  message: "",
  customerGroup: null,
  customers: [],
  customerStatus: null,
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

/** «نوشتن پیام جدید» — free text that waits for admin approval */
const isCustomMessage = (template?: ComboOption | null) =>
  !template || template.id === NEW_MESSAGE_TEMPLATE.id;

const isManualGroup = (group?: ComboOption | null) =>
  group?.id === MANUAL_GROUP;

/** Audience body; `undefined` until it can be resolved (no group, or manual with nobody picked) */
const toAudienceBody = ({
  customerGroup,
  customerStatus,
  customers,
}: Pick<SendSmsFormValues, "customerGroup" | "customerStatus" | "customers">):
  SmsAudienceBody | undefined => {
  if (!customerGroup) return undefined;
  const isManual = isManualGroup(customerGroup);
  if (isManual && !customers.length) return undefined;
  return {
    group: String(customerGroup.id),
    customerStatus: customerStatus ? String(customerStatus.id) : undefined,
    customerIds: isManual ? customers.map(({ id }) => String(id)) : undefined,
  };
};

const isLinkToken = ({ token, label }: SmsToken) =>
  /link/i.test(token) || label.trim() === "لینک";

const toCampaignBody = (
  values: SendSmsFormValues,
  audience: SmsAudienceBody,
  tokens: SmsToken[],
): CreateSmsCampaignBody => ({
  ...audience,
  title: values.title.trim(),
  // Mock templates have no server ids, so only the body is sent
  body: toApiMessage(values.message.trim(), tokens),
  scheduledAt: isScheduledOption(values.schedule)
    ? values.scheduledAt
    : undefined,
});

/** فرم «ارسال پیامک جدید» */
const SendSmsForm = () => {
  const { canOperate } = usePlanAccess();
  const canWriteSms = canOperate("sms");
  const notifyPlanLock = useNotifyPlanLock();
  const { showToast } = useToast();
  const messageFieldRef = useRef<HTMLDivElement>(null);
  const sendingRef = useModalRef();
  const awaitsAdminReviewRef = useRef(false);
  const [awaitsAdminReview, setAwaitsAdminReview] = useState(false);
  const [reviewIsScheduled, setReviewIsScheduled] = useState(false);

  const markAdminReviewNotice = (awaitsReview: boolean, scheduled: boolean) => {
    awaitsAdminReviewRef.current = awaitsReview;
    setAwaitsAdminReview(awaitsReview);
    setReviewIsScheduled(scheduled);
  };

  const { groups, customerStatuses, tokens } = useSmsOptions();
  const tokenChips = tokens.filter((item) => !isLinkToken(item));

  const methods = useForm<SendSmsFormValues>({ defaultValues: DEFAULT_VALUES });
  const { control, getValues, setValue } = methods;

  const [
    customerGroup,
    customers,
    customerStatus,
    schedule,
    scheduledAt,
    message,
  ] = useWatch({
    control,
    name: [
      "customerGroup",
      "customers",
      "customerStatus",
      "schedule",
      "scheduledAt",
      "message",
    ],
  });
  const isScheduled = isScheduledOption(schedule);
  const isManual = isManualGroup(customerGroup);
  const audience = toAudienceBody({ customerGroup, customerStatus, customers });
  const previewBody: SmsAudiencePreviewBody | undefined = audience
    ? {
        ...audience,
        ...(message?.trim()
          ? { body: toApiMessage(message.trim(), tokens) }
          : {}),
      }
    : undefined;
  const preview = useSmsAudiencePreview(previewBody);
  // Manual group with nobody picked: no request, count 0
  const recipientCount = audience ? preview?.recipientCount : 0;
  const skippedWithoutPhone = preview?.skippedWithoutPhone ?? 0;
  const perRecipientParts = partsPerRecipient(
    preview?.totalParts,
    preview?.recipientCount,
  );

  const { mutate: createCampaign, isPending: isSending } = useApiMutation<
    unknown,
    CreateSmsCampaignBody
  >({
    url: SendApi.smsCampaigns,
    invalidateQueries: [GetApi.smsSummary.key, GetApi.smsCampaigns.key],
    hasSuccessToast: false,
    onSuccess: (_, body) => {
      if (body.scheduledAt && !awaitsAdminReviewRef.current) {
        showToast({
          type: "success",
          content: "ارسال پیامک با موفقیت زمان‌بندی شد",
          hasClose: true,
          duration: 2000,
        });
      }
      methods.reset(DEFAULT_VALUES);
    },
    // Values are kept so the campaign can be fixed and resent
    onError: () => {
      sendingRef.current?.close();
      markAdminReviewNotice(false, false);
    },
  });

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

  const handleCustomerGroupChange = (group: ComboOption | null) => {
    if (!isManualGroup(group)) setValue("customers", []);
  };

  // The customer picker is filtered by status, so picks may no longer match
  const handleCustomerStatusChange = () => setValue("customers", []);

  const handleScheduleChange = (option: ComboOption | null) => {
    if (!isScheduledOption(option)) setValue("scheduledAt", "");
  };

  const handleSubmit = (values: SendSmsFormValues) => {
    if (!canWriteSms) {
      notifyPlanLock?.("sms");
      return;
    }
    const audienceBody = toAudienceBody(values);
    if (!audienceBody) return;
    const scheduled = isScheduledOption(values.schedule);
    const awaitsReview = isCustomMessage(values.template);
    markAdminReviewNotice(awaitsReview, scheduled);
    // Custom text is not sent yet; the modal explains that it waits for admin approval
    if (!scheduled || awaitsReview) sendingRef.current?.open();
    createCampaign(toCampaignBody(values, audienceBody, tokens));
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
      value:
        customerGroup && recipientCount !== undefined
          ? `${formatNumber(recipientCount)} مشتری`
          : undefined,
    },
    {
      label: "تعداد بخش",
      value:
        preview?.totalParts == null
          ? undefined
          : formatNumber(preview.totalParts, "en"),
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
            {tokenChips.map((item) => (
              <Button
                key={item.token}
                variant="outlined"
                size="md"
                iconLeft={<IconAdd className="shrink-0" />}
                className="max-md:first:order-last"
                onPress={() => insertToken(toDisplayToken(item))}
                planLocked={!canWriteSms} planFeature="sms"
              >
                {item.label}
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
              items={groups}
              hasClear={false}
              onChange={handleCustomerGroupChange}
              validate={validators.required}
              portal
            />
            <RField
              name="customerStatus"
              label="وضعیت مشتری"
              Component={Combobox}
              items={customerStatuses}
              onChange={handleCustomerStatusChange}
              className="max-md:order-first"
              portal
            />
            {isManual && (
              <ComboboxData
                url={GetApi.customers.url}
                queryKey={GetApi.customers.key}
                datakey="data.items"
                label="fullName"
                params={
                  customerStatus
                    ? { status: String(customerStatus.id) }
                    : undefined
                }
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
            {skippedWithoutPhone > 0 && (
              <p className="caption-md text-font-neutral">
                {`${formatNumber(skippedWithoutPhone)} مشتری بدون شماره موبایل معتبر ارسال نمی‌شوند`}
              </p>
            )}
          </div>

          <Button
            type="submit"
            isPending={isSending}
            planLocked={!canWriteSms} planFeature="sms"
            className="w-full md:w-auto md:self-start"
          >
            تایید و ارسال پیامک
          </Button>
        </div>
      </div>
      <SmsSendingModal
        ref={sendingRef}
        isSending={isSending}
        awaitsAdminReview={awaitsAdminReview}
        isScheduled={reviewIsScheduled}
      />
    </RForm>
  );
};

export default SendSmsForm;

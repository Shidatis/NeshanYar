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
import { validators } from "st/constants/validators";
import { toJalali } from "st/utils/utils";
import SmsSectionHeader from "@/modules/dashboard/sms-panel/SmsSectionHeader";
import {
  ADMIN_CUSTOMER_GROUPS,
  ADMIN_SMS_TOKEN_CHIPS,
  type AdminCustomerGroupOption,
} from "./adminCustomerGroups.mock";

const SCHEDULE_OPTIONS: ComboOption[] = [
  { id: "now", label: "ارسال در همین لحظه" },
  { id: "scheduled", label: "ارسال در زمان مشخص" },
];

type AdminSendSmsFormValues = {
  customerGroup: AdminCustomerGroupOption | null;
  message: string;
  schedule: ComboOption | null;
  scheduledAt: string;
};

const DEFAULT_VALUES: AdminSendSmsFormValues = {
  customerGroup: null,
  message: "",
  schedule: SCHEDULE_OPTIONS[0] ?? null,
  scheduledAt: "",
};

const isScheduledOption = (option?: ComboOption | null) =>
  option?.id === "scheduled";

/** فرم ارسال پیامک ادمین — استاتیک، بدون API */
const AdminSendSmsForm = () => {
  const messageFieldRef = useRef<HTMLDivElement>(null);
  const methods = useForm<AdminSendSmsFormValues>({
    defaultValues: DEFAULT_VALUES,
  });
  const { control, getValues, setValue } = methods;

  const [customerGroup, schedule, scheduledAt] = useWatch({
    control,
    name: ["customerGroup", "schedule", "scheduledAt"],
  });
  const isScheduled = isScheduledOption(schedule);

  const applyGroupMessage = (option: ComboOption | null) => {
    const group = option as AdminCustomerGroupOption | null;
    if (typeof group?.text === "string") {
      setValue("message", group.text, {
        shouldDirty: true,
        shouldValidate: true,
      });
    }
  };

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

  const handleScheduleChange = (option: ComboOption | null) => {
    if (!isScheduledOption(option)) setValue("scheduledAt", "");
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
      value: undefined,
    },
  ];

  return (
    <RForm
      methods={methods}
      onSubmit={() => undefined}
      className="border-border-subtle rounded-12r p-16x md:p-24x gap-24x flex flex-col md:border"
    >
      <SmsSectionHeader
        title="ارسال پیامک جدید"
        description="گیرنده‌ها را انتخاب کنید، پیام را بنویسید و پیش از ارسال بررسی کنید."
      />

      <div className="gap-16x lg:gap-24x grid grid-cols-1 lg:grid-cols-2 lg:items-start">
        <div className="bg-surface-default rounded-8r p-16x gap-16x flex flex-col">
          <RField
            name="customerGroup"
            label="گروه مشتریان"
            Component={Combobox}
            items={ADMIN_CUSTOMER_GROUPS}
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
            {ADMIN_SMS_TOKEN_CHIPS.map((item) => (
              <Button
                key={item.id}
                variant="outlined"
                size="md"
                iconLeft={<IconAdd className="shrink-0" />}
                className="max-md:first:order-last"
                onPress={() => insertToken(item.token)}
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
                <div
                  key={label}
                  className="gap-4x sm:gap-16x flex flex-col sm:flex-row sm:items-center sm:justify-between"
                >
                  <dt className="body-base text-font-default">{label}</dt>
                  <dd className="body-base text-font-brand">{value ?? "—"}</dd>
                </div>
              ))}
            </dl>
          </div>

          <Button type="submit" className="w-full md:w-auto md:self-start">
            تایید و ارسال پیامک
          </Button>
        </div>
      </div>
    </RForm>
  );
};

export default AdminSendSmsForm;

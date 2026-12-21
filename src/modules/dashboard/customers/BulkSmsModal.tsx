"use client";

import { ResultMessage } from "@/components/ResultMessage";
import ModalHeader from "@/components/modals/ModalHeader";
import { StepTransition } from "@/modules/auth/StepTransition";
import {
  MANUAL_GROUP,
  type CreateSmsCampaignBody,
  type SmsCampaign,
} from "@/modules/dashboard/sms-panel/smsCampaign.types";
import {
  useSmsAudiencePreview,
  useSmsOptions,
} from "@/modules/dashboard/sms-panel/useSmsPanel";
import { IconCheck } from "icons";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import Button from "st/components/Button";
import Combobox, {
  type ComboOption,
} from "st/components/Form/Combobox/Combobox";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextAreaInput from "st/components/Form/TextAreaInput";
import { ResponsiveModal } from "st/components/Modal";
import { GetApi, SendApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { useModalController, type ModalRefType } from "st/hooks/ModalRef";
import { useApiMutation } from "st/hooks/useApi";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";
import { useNotifyPlanLock } from "@/modules/dashboard/subscription/planLockNotice";
import { formatNumber } from "st/utils/parser";
import { toJalali } from "st/utils/utils";

const MAX_LENGTH = 300;

type BulkSmsValues = {
  group: ComboOption | null;
  message: string;
};

type CreateSmsCampaignResponse = { data?: Partial<SmsCampaign> };

const validateMessage = (value?: string) =>
  validators.required(value) ??
  ((value?.length ?? 0) > MAX_LENGTH
    ? `متن پیامک حداکثر ${formatNumber(MAX_LENGTH)} کاراکتر است`
    : undefined);

/** «ارسال پیامک گروهی» از صفحه مشتریان؛ همان API پنل پیامک، با ارسال فوری */
const BulkSmsModal = ({ ref }: { ref: ModalRefType }) => {
  const { canOperate } = usePlanAccess();
  const canWriteSms = canOperate("sms");
  const notifyPlanLock = useNotifyPlanLock();

  const groups = useSmsOptions().groups.filter(({ id }) => id !== MANUAL_GROUP);
  const [sentCount, setSentCount] = useState<number | null>(null);

  const methods = useForm<BulkSmsValues>({
    defaultValues: { group: null, message: "" },
  });
  const { isOpen, setIsOpen } = useModalController({
    ref,
    onOpen: () => {
      setSentCount(null);
      methods.reset({ group: groups[0] ?? null, message: "" });
    },
  });

  const [group, message] = useWatch({
    control: methods.control,
    name: ["group", "message"],
  });
  const preview = useSmsAudiencePreview(
    group ? { group: String(group.id) } : undefined,
  );
  const skippedWithoutPhone = preview?.skippedWithoutPhone ?? 0;

  const { mutate: createCampaign, isPending } = useApiMutation<
    CreateSmsCampaignResponse,
    CreateSmsCampaignBody
  >({
    url: SendApi.smsCampaigns,
    invalidateQueries: [GetApi.smsSummary.key, GetApi.smsCampaigns.key],
    // The success step below is the feedback
    hasSuccessToast: false,
    onSuccess: (res) =>
      setSentCount(res?.data?.recipientCount ?? preview?.recipientCount ?? 0),
  });

  const handleSubmit = (values: BulkSmsValues) => {
    if (!canWriteSms) {
      notifyPlanLock?.("sms");
      return;
    }
    if (!values.group) return;
    createCampaign({
      group: String(values.group.id),
      // The API requires a title and this modal has no title field
      title: `پیامک گروهی مشتریان - ${toJalali(new Date().toISOString(), true)}`,
      body: values.message.trim(),
    });
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      modalName="bulk-sms"
      desktopModalClassName="w-[500px] max-w-[92vw]"
    >
      <StepTransition stepKey={sentCount == null ? "form" : "sent"}>
        {sentCount == null ? (
          <RForm
            methods={methods}
            onSubmit={handleSubmit}
            className="gap-24x flex flex-col"
          >
            <ModalHeader
              title="ارسال پیامک گروهی"
              description="مخاطبان را انتخاب کنید و متن پیامک را بنویسید."
              onOpenChange={setIsOpen}
            />
            <RField
              name="group"
              label="مخاطبان"
              Component={Combobox}
              items={groups}
              hasClear={false}
              validate={validators.required}
              portal
            />
            <RField
              name="message"
              label="متن پیامک"
              Component={TextAreaInput}
              rows={6}
              maxLength={MAX_LENGTH}
              placeholder="متن پیامک را بنویسید"
              description={`${formatNumber(message?.length ?? 0)}/${formatNumber(MAX_LENGTH)}`}
              validate={validateMessage}
            />
            <p className="bg-surface-default text-font-neutral body-base rounded-8r p-12x">
              {skippedWithoutPhone > 0
                ? `${formatNumber(skippedWithoutPhone)} مشتری شماره موبایل معتبر ندارند و پیامک برایشان ارسال نمی‌شود.`
                : "برای مشتریانی که شماره موبایل معتبر ندارند پیامک ارسال نمی‌شود."}
            </p>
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
              <Button
                type="submit"
                size="lg"
                className="w-full"
                isPending={isPending}
                planLocked={!canWriteSms} planFeature="sms"
              >
                ارسال پیامک
              </Button>
            </div>
          </RForm>
        ) : (
          <ResultMessage
            icon={<IconCheck width={24} height={24} />}
            title="ارسال پیامک انبوه با موفقیت انجام شد"
            onClose={() => setIsOpen(false)}
          >
            <p className="body-base text-font-default">
              {`${formatNumber(sentCount)} کاربر شامل پیامک انبوه شده‌اند.`}
            </p>
          </ResultMessage>
        )}
      </StepTransition>
    </ResponsiveModal>
  );
};

export default BulkSmsModal;

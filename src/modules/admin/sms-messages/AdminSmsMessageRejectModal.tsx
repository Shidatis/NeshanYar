"use client";

import ModalFooter from "@/components/modals/ModalFooter";
import ModalHeader from "@/components/modals/ModalHeader";
import { useForm } from "react-hook-form";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextAreaInput from "st/components/Form/TextAreaInput";
import { ResponsiveModal } from "st/components/Modal";
import { GetApi, SendApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { useApiMutation } from "st/hooks/useApi";

type FormValues = {
  rejectionReason: string;
};

type RejectPayload = {
  rejectionReason: string;
};

const EMPTY_VALUES: FormValues = {
  rejectionReason: "",
};

export type AdminSmsMessageRejectPayload = {
  id: string;
};

type Props = {
  ref: ModalRefType;
  onRejected?: () => void;
};

const AdminSmsMessageRejectModal = ({ ref, onRejected }: Props) => {
  const methods = useForm<FormValues>({ defaultValues: EMPTY_VALUES });

  const {
    isOpen,
    close,
    payload,
  } = useModalController<AdminSmsMessageRejectPayload>({
    ref,
    onOpen: () => methods.reset(EMPTY_VALUES),
    onClose: () => methods.reset(EMPTY_VALUES),
  });

  const messageId = payload?.id ?? "";

  const { mutate, isPending } = useApiMutation<unknown, RejectPayload>({
    url: SendApi.adminSmsMessageReject(messageId),
    method: "POST",
    successMessage: "درخواست رد شد",
    invalidateQueries: [
      GetApi.adminSmsMessages.key,
      ...(messageId ? [GetApi.adminSmsMessageDetail.key(messageId)] : []),
    ],
    onSuccess: () => {
      close();
      onRejected?.();
    },
  });

  const handleOpenChange = (open: boolean) => {
    if (!open && !isPending) close();
  };

  const handleSubmit = (values: FormValues) => {
    if (!messageId || isPending) return;
    const rejectionReason = values.rejectionReason.trim();
    if (!rejectionReason) return;
    mutate(
      { rejectionReason },
      SendApi.adminSmsMessageReject(messageId),
    );
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      desktopModalClassName="w-full max-w-[600px]"
      modalName="رد درخواست پیام"
    >
      <RForm
        methods={methods}
        onSubmit={handleSubmit}
        className="gap-24x flex flex-col"
      >
        <ModalHeader title="رد درخواست" onOpenChange={handleOpenChange} />

        <RField
          name="rejectionReason"
          label="علت رد"
          Component={TextAreaInput}
          size="sm"
          hasStar
          validate={validators.required}
        />

        <ModalFooter
          onOpenChange={handleOpenChange}
          submitButtonText="تایید رد"
          cancelButtonText="لغو و بازگشت"
          isPending={isPending}
          type="delete"
        />
      </RForm>
    </ResponsiveModal>
  );
};

export default AdminSmsMessageRejectModal;

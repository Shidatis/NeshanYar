"use client";

import ModalFooter from "@/components/modals/ModalFooter";
import ModalHeader from "@/components/modals/ModalHeader";
import { useRouter } from "next/navigation";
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
  status: "rejected";
  rejectionReason: string;
};

const EMPTY_VALUES: FormValues = {
  rejectionReason: "",
};

export type LoanRejectModalPayload = {
  id: string;
};

const LoanRejectModal = ({ ref }: { ref: ModalRefType }) => {
  const router = useRouter();
  const methods = useForm<FormValues>({ defaultValues: EMPTY_VALUES });

  const {
    isOpen,
    close,
    payload: loan,
  } = useModalController<LoanRejectModalPayload>({
    ref,
    onOpen: () => methods.reset(EMPTY_VALUES),
    onClose: () => methods.reset(EMPTY_VALUES),
  });

  const loanId = loan?.id ?? "";

  const { mutate, isPending } = useApiMutation<unknown, RejectPayload>({
    url: SendApi.adminChangeStatus(loanId),
    method: "PATCH",
    invalidateQueries: [
      GetApi.adminLoans.key,
      ...(loanId ? [GetApi.adminLoanDetail.key(loanId)] : []),
    ],
    onSuccess: () => {
      close();
      router.push("/admin/loan-management");
    },
  });

  const handleOpenChange = (open: boolean) => {
    if (!open) close();
  };

  const handleSubmit = (values: FormValues) => {
    if (!loanId || isPending) return;
    const rejectionReason = values.rejectionReason.trim();
    if (!rejectionReason) return;
    mutate(
      { status: "rejected", rejectionReason },
      SendApi.adminChangeStatus(loanId),
    );
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      modalClassName="max-w-[600px]"
      modalName="رد درخواست وام"
    >
      <RForm
        methods={methods}
        onSubmit={handleSubmit}
        className="gap-24x flex flex-col"
      >
        <ModalHeader
          title="رد درخواست وام"
          description="در صورت تایید، وضعیت پرونده به رد شده تغییر می‌کند و این عملیات قابل بازگشت نیست. از انجام این عملیات اطمینان حاصل کنید."
          onOpenChange={handleOpenChange}
        />

        <RField
          name="rejectionReason"
          label="دلیل رد"
          Component={TextAreaInput}
          placeholder="دلیل رد این درخواست را توضیح دهید"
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

export default LoanRejectModal;

"use client";

import { IconClose } from "icons";
import { useForm, useWatch } from "react-hook-form";
import Button from "st/components/Button";
import Combobox, {
  type ComboOption,
} from "st/components/Form/Combobox/Combobox";
import ComboboxData from "st/components/Form/ComboboxData";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextInput from "st/components/Form/TextInput";
import { GetApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { toSalesOpOptions } from "@/modules/dashboard/performaInvoices/form/PerformaInvoiceForm";
import { multiplyValidator } from "st/utils/utils";
import { useState, useEffect } from "react";
import { CopyInviteLink } from "../copyInviteLink/CopyInviteLink";
import { useApiMutation } from "st/hooks/useApi";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";
import { useNotifyPlanLock } from "@/modules/dashboard/subscription/planLockNotice";

type CreateConversationForm = {
  subject: string;
  customerName: string;
  customerPhone: string;
  saleOp: ComboOption | null;
  chanceName: string;
  chatLink: string;
};

type Props = {
  onCancel: () => void;
};

export function CreateConversationFormContent({ onCancel }: Props) {
  const { canOperate } = usePlanAccess();
  const canWriteChat = canOperate("chat");
  const notifyPlanLock = useNotifyPlanLock();
  const [chatCreated, setChatCreated] = useState<boolean>(false);
  const [chatLink, setChatLink] = useState<string>("");
  const methods = useForm<CreateConversationForm>({});
  const saleOp = useWatch({
    control: methods.control,
    name: "saleOp",
  });

  const { clearErrors } = methods;

  useEffect(() => {
    if (saleOp) {
      clearErrors("saleOp");
    }
  }, [saleOp, clearErrors]);

  const handlePlacement = () => {
    const selected = methods.getValues("saleOp");

    if (!selected) {
      methods.setError("saleOp", {
        type: "required",
        message: "ابتدا یک فرصت فروش انتخاب کنید",
      });
      return;
    }

    const phone = selected.customerPhone;
    const name = selected.customerName;
    if (typeof phone !== "string" || !phone.trim()) return;
    if (typeof name !== "string" || !name.trim()) return;
    methods.setValue("customerPhone", phone.trim(), {
      shouldDirty: true,
      shouldValidate: true,
    });
    methods.setValue("customerName", name, {
      shouldDirty: true,
      shouldValidate: true,
    });
  };
  const { mutate, isPending } = useApiMutation<any>({
    url: GetApi.conversations.url,
    invalidateQueries: [GetApi.conversations.key],
    successMessage: "گفتگو با موفقیت ایجاد شد",
    onSuccess: (response) => {
      setChatLink(response.data.inviteLink);
      setChatCreated(true);
    },
  });

  const handleSubmit = (values: CreateConversationForm) => {
    if (!canWriteChat) {
      notifyPlanLock?.("chat");
      return;
    }
    const payload = {
      subject: values.subject,
      customerName: values.customerName,
      customerPhone: values.customerPhone,
      ...(values.saleOp?.id
        ? { relatedId: values.saleOp?.id, relatedType: "sales_opportunity" }
        : {}),
    };
    mutate(payload);
  };

  const form = (
    <RForm
      className="gap-24x flex flex-col items-start"
      methods={methods}
      onSubmit={handleSubmit}
    >
      <div className="pb-12x border-border-default flex w-full flex-col items-start justify-between border-b border-dashed md:flex-row md:items-center md:border-0 md:pb-0">
        <div className="gap-16x md:gap-2x flex flex-col">
          <h6 className="heading-b6 text-font-default">ثبت گفتگو جدید</h6>
          <p className="body-base text-font-neutral">
            گفتگو جدید را ثبت کنید و لینک دعوت را برای مشتری ارسال کنید.
          </p>
        </div>
        <Button
          shape="rounded"
          color="ghost"
          className="hidden md:block"
          onPress={onCancel}
          iconLeft={<IconClose />}
          aria-label="بستن"
          iconOnly
        />
      </div>
      <div className="gap-16x grid w-full grid-cols-2">
        <RField
          name="subject"
          label="موضوع گفتگو"
          Component={TextInput}
          placeholder="مثال: پیش‌فاکتور 13"
          className="col-span-2"
          // validate={validators.required}
        />
        <RField
          name="customerName"
          label="نام مشتری"
          Component={TextInput}
          placeholder="مثال: علی احمدی"
          className="col-span-2 md:col-span-1"
          validate={validators.required}
        />
        <RField
          name="customerPhone"
          label="شماره تماس مشتری"
          Component={TextInput}
          placeholder="مثال: 09123456789"
          className="col-span-2 md:col-span-1"
          validate={multiplyValidator([
            validators.required,
            validators.mobileNumber,
          ])}
        />
        <ComboboxData
          url={GetApi.salesOp.url}
          queryKey={[...GetApi.salesOp.key]}
          // fetchFirst
          transformData={toSalesOpOptions}
        >
          <RField
            name="saleOp"
            Component={Combobox}
            label="فرصت فروش"
            placeholder="فرصت فروش را انتخاب کنید"
            canSearch
            className="col-span-2"
            size="sm"
            portal
          />
        </ComboboxData>
        <p className="body-base text-font-neutral col-span-2">
          نام و شماره تماس مشتری را وارد کنید یا از دکمه زیر نام شماره تماس ثبت
          شده در فرصت فروش مربوط به مشتری را جاگذاری کنید.
        </p>
        <Button
          size="lg"
          color="ghost"
          className="col-span-2"
          onPress={handlePlacement}
          isDisabled={!saleOp}
        >
          جایگذاری نام و شماره تماس از فرصت فروش
        </Button>
      </div>
      {/* </div> */}
      <div className="gap-16x pt-12x border-border-subtle grid w-full border-t border-dashed md:grid-cols-2">
        <Button
          size="lg"
          color="primary"
          type="submit"
          className="md:order-2"
          isPending={isPending}
          planLocked={!canWriteChat} planFeature="chat"
        >
          ارسال لینک دعوت
        </Button>
        <Button
          size="lg"
          color="ghost"
          onPress={() => {
            methods.reset();
            onCancel();
          }}
        >
          لغو و بازگشت
        </Button>
      </div>
    </RForm>
  );

  return (
    <>
      {chatCreated ? (
        <CopyInviteLink link={chatLink} onClose={onCancel} />
      ) : (
        form
      )}
    </>
  );
}

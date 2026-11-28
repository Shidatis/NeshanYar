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
import { GetApi, SendApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { toSalesOpOptions } from "@/modules/dashboard/performaInvoices/form/PerformaInvoiceForm";
import { multiplyValidator } from "st/utils/utils";
import { useState, useEffect } from "react";

type CreateConversationForm = {
  conversationTitle: string;
  customerName: string;
  customerPhone: string;
  saleOp: ComboOption | null;
  chanceName: string;
  chatLink: string;
};

type Props = {
  onCancel: () => void;
  //   //   onSuccess?: () => void;
  //   //   onCreated?: (opportunity: ComboOption) => void;
  //   //   customerId?: string;
  //   //   customerName?: string;
};

export function CreateConversationFormContent({ onCancel }: Props) {
  const [chatCreated, setChatCreated] = useState<boolean>(false);
  //   const router = useRouter();
  //   const pathname = usePathname();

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
  //   const { mutate, isPending } = useApiMutation<
  //     CreateSalesOpResponse,
  //     CreateSalesOpBody
  //   >({
  //     url: SendApi.salesOp,
  //     invalidateQueries: [
  //       GetApi.salesOp.key,
  //       GetApi.salesOpSummary.key,
  //       SALES_OP_CHECKLIST_KEY,
  //       GetApi.customers.key,
  //       GetApi.customersSummary.key,
  //       ...(customerId ? [GetApi.customer.key(customerId)] : []),
  //     ],
  //     successMessage: "فرصت فروش با موفقیت ثبت شد",
  //     onSuccess: (response, body) => {
  //       useUserStore.getState().markProgress("hasSalesOpportunity");
  //       const id = response?.data?.id ?? response?.id;
  //       if (id != null) {
  //         onCreated?.({ id, label: body.title });
  //       }
  //       methods.reset(getDefaultValues());
  //       onSuccess?.();
  //       onCancel();
  //       if (!onCreated && !onSuccess && pathname !== AllTab.Opportunity.link) {
  //         router.push(AllTab.Opportunity.link);
  //       }
  //     },
  //   });

  const handleSubmit = (values: CreateConversationForm) => {
    console.log(values);
    methods.setValue("chatLink", "Tabloyar.com/chat/123");
    setChatCreated(true);
  };

  const copyButton = (
    <Button
      size="sm"
      onPress={() => {
        navigator.clipboard.writeText(methods.getValues("chatLink"));
      }}
    >
      کپی کردن لینک
    </Button>
  );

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
          name="conversationTitle"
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
          //   isPending={isPending}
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

  const copyLink = (
    <RForm
      methods={methods}
      onSubmit={() => {
        methods.reset();
        onCancel();
      }}
      className="gap-24x flex flex-col"
    >
      <div className="pb-12x border-border-default flex w-full flex-col items-start justify-between border-b border-dashed md:flex-row md:items-center md:border-0 md:pb-0">
        <h6 className="heading-b6 text-font-default">دعوت مشتری به گفتگو</h6>
        <Button
          shape="rounded"
          color="ghost"
          className="hidden md:block"
          onPress={() => {
            methods.reset();
            onCancel();
          }}
          iconLeft={<IconClose />}
          aria-label="بستن"
          iconOnly
        />
      </div>
      <p className="body-base text-font-default">
        گفتگو جدید را ثبت کنید و لینک دعوت را برای مشتری ارسال کنید.
      </p>
      <RField
        name="chatLink"
        Component={TextInput}
        size="sm"
        isReadOnly
        Left={copyButton}
      />
      <div className="pt-12x border-border-subtle w-full border-t border-dashed ">
        <Button size="lg" type="submit" color="ghost" className="w-full">
          لغو و بازگشت
        </Button>
      </div>
    </RForm>
  );

  return <>{chatCreated ? copyLink : form}</>;
}

"use client";

import { IconClose, IconUserPlus } from "icons";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { useFormSettings } from "@/modules/dashboard/settings/form-settings/useFormSettings";
import { SALES_OP_CHECKLIST_KEY } from "@/modules/dashboard/opportunity/useOpportunityChecklist";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";
import Button from "st/components/Button";
import Combobox, {
  type ComboOption,
} from "st/components/Form/Combobox/Combobox";
import ComboboxData from "st/components/Form/ComboboxData";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextAreaInput from "st/components/Form/TextAreaInput";
import TextInput from "st/components/Form/TextInput";
import LoadingSpinner from "st/components/LoadingSpinner";
import { GetApi, SendApi } from "st/constants/api";
import { AllTab } from "st/constants/tabular";
import { useModalRef } from "st/hooks/ModalRef";
import { useApiMutation } from "st/hooks/useApi";
import { useUserStore } from "st/store/user";
import { cn } from "st/utils/utils";
import AddCustomerModal from "./AddCustomerModal";

type AddSaleChanceForm = {
  customer: ComboOption | null;
  title: string;
  approximateValueToman: string;
  owner: ComboOption | null;
  description: string;
};

type CreateSalesOpBody = {
  title: string;
  approximateValueToman: number;
  customerId?: string;
  ownerUserId: string;
  description?: string;
  stage: "awareness";
};

type CreateSalesOpResponse = {
  id?: string | number;
  data?: { id?: string | number };
};

type Props = {
  onCancel: () => void;
  onSuccess?: () => void;
  onCreated?: (opportunity: ComboOption) => void;
  customerId?: string;
  customerName?: string;
};

type FieldSlot = {
  key: string;
  forceFull?: boolean;
  node: ReactNode;
};

function withOddLastFullWidth(
  slots: FieldSlot[],
): Array<FieldSlot & { full: boolean }> {
  const fullFlags = slots.map((slot) => Boolean(slot.forceFull));
  let segmentStart = 0;

  const flushSegment = (end: number) => {
    const halfIndexes: number[] = [];
    for (let i = segmentStart; i < end; i++) {
      if (!slots[i]?.forceFull) halfIndexes.push(i);
    }
    if (halfIndexes.length % 2 === 1) {
      fullFlags[halfIndexes[halfIndexes.length - 1]!] = true;
    }
  };

  for (let i = 0; i < slots.length; i++) {
    if (slots[i]?.forceFull) {
      flushSegment(i);
      segmentStart = i + 1;
    }
  }
  flushSegment(slots.length);

  return slots.map((slot, index) => ({
    ...slot,
    full: fullFlags[index] ?? false,
  }));
}

export function AddSaleChanceFormContent({
  onCancel,
  onSuccess,
  onCreated,
  customerId,
  customerName,
}: Props) {
  const { canOperate } = usePlanAccess();
  const canWriteCrm = canOperate("crm");
  const router = useRouter();
  const pathname = usePathname();
  const isCustomerLocked = Boolean(customerId);
  const addCustomerRef = useModalRef();
  const workspaceId = useUserStore((s) => s.user?.activeWorkspace?.id);
  const currentUser = useUserStore((s) => s.user);
  const settings = useFormSettings("sales_opportunity");

  const lockedCustomer = useMemo<ComboOption | null>(
    () => (customerId ? { id: customerId, label: customerName ?? "" } : null),
    [customerId, customerName],
  );

  const defaultOwner = useMemo<ComboOption | null>(() => {
    if (!currentUser?.id) return null;
    return {
      id: currentUser.id,
      label: currentUser.fullName || currentUser.phone || String(currentUser.id),
    };
  }, [currentUser]);

  const getDefaultValues = (): AddSaleChanceForm => ({
    customer: lockedCustomer,
    title: "",
    approximateValueToman: "",
    owner: defaultOwner,
    description: "",
  });

  const methods = useForm<AddSaleChanceForm>({
    defaultValues: getDefaultValues(),
  });

  useEffect(() => {
    if (lockedCustomer) methods.setValue("customer", lockedCustomer);
  }, [lockedCustomer, methods]);

  useEffect(() => {
    if (defaultOwner && !methods.getValues("owner")) {
      methods.setValue("owner", defaultOwner);
    }
  }, [defaultOwner, methods]);

  const { mutate, isPending } = useApiMutation<
    CreateSalesOpResponse,
    CreateSalesOpBody
  >({
    url: SendApi.salesOp,
    invalidateQueries: [
      GetApi.salesOp.key,
      GetApi.salesOpSummary.key,
      SALES_OP_CHECKLIST_KEY,
      GetApi.customers.key,
      GetApi.customersSummary.key,
      ...(customerId ? [GetApi.customer.key(customerId)] : []),
    ],
    successMessage: "فرصت فروش با موفقیت ثبت شد",
    onSuccess: (response, body) => {
      useUserStore.getState().markProgress("hasSalesOpportunity");
      const id = response?.data?.id ?? response?.id;
      if (id != null) {
        const customer = methods.getValues("customer");
        onCreated?.({
          id,
          label: body.title,
          ...(customer?.id != null
            ? {
                customerId: customer.id,
                customerName: customer.label,
                customerPhone:
                  typeof customer.primaryPhone === "string"
                    ? customer.primaryPhone
                    : undefined,
              }
            : body.customerId
              ? { customerId: body.customerId }
              : {}),
        });
      }
      methods.reset(getDefaultValues());
      onSuccess?.();
      onCancel();
      if (!onCreated && !onSuccess && pathname !== AllTab.Opportunity.link) {
        router.push(AllTab.Opportunity.link);
      }
    },
  });

  const handleSubmit = (values: AddSaleChanceForm) => {
    const ownerUserId =
      values.owner?.id != null
        ? String(values.owner.id)
        : currentUser?.id
          ? String(currentUser.id)
          : "";
    if (!ownerUserId) return;

    const selectedCustomerId = isCustomerLocked
      ? customerId
      : values.customer?.id != null
        ? String(values.customer.id)
        : undefined;
    const description = values.description?.trim();
    const approximateValueToman = Number(values.approximateValueToman) || 0;

    mutate({
      title: values.title.trim(),
      approximateValueToman,
      ...(selectedCustomerId ? { customerId: selectedCustomerId } : {}),
      ownerUserId,
      ...(description ? { description } : {}),
      stage: "awareness",
    });
  };

  const slotBuilders: Record<string, (label: string) => FieldSlot | null> = {
    title: (label) => ({
      key: "title",
      node: (
        <RField
          name="title"
          label={label}
          Component={TextInput}
          placeholder="مثلا فرصت فروش"
          validate={settings.validateOf("title", true)}
        />
      ),
    }),
    customerId: (label) =>
      isCustomerLocked
        ? {
            key: "customerId",
            node: (
              <RField
                name="customer"
                label={label}
                Component={Combobox}
                items={lockedCustomer ? [lockedCustomer] : []}
                isDisabled
                hasClear={false}
                portal
              />
            ),
          }
        : {
            key: "customerId",
            node: (
              <ComboboxData
                url={GetApi.customers.url}
                queryKey={GetApi.customers.key}
                datakey="data.items"
                label="fullName"
                hasPagination
                searchKey="name"
              >
                <RField
                  name="customer"
                  label={label}
                  Component={Combobox}
                  placeholder="مشتری را انتخاب کنید"
                  canSearch
                  portal
                  hasClear
                  validate={settings.validateOf("customerId", false)}
                  emptyAction={{
                    title: "مشتری پیدا نشد!",
                    description: "برای افزودن مشتری، روی دکمه + کلیک کنید.",
                    icon: <IconUserPlus width={16} height={16} />,
                    tooltip: "افزودن مشتری",
                    onAction: () => addCustomerRef.current.open(),
                  }}
                />
              </ComboboxData>
            ),
          },
    approximateValueToman: (label) => ({
      key: "approximateValueToman",
      node: (
        <RField
          name="approximateValueToman"
          label={label}
          Component={TextInput}
          placeholder="مثلا 100000000"
          Left={<p className="body-base text-font-neutral">تومان</p>}
          number
          hasSeparator
          validate={settings.validateOf("approximateValueToman", false)}
        />
      ),
    }),
    ownerUserId: (label) => ({
      key: "ownerUserId",
      node: workspaceId ? (
        <ComboboxData
          url={GetApi.workspaceMembers.url(workspaceId)}
          queryKey={GetApi.workspaceMembers.key(workspaceId)}
          datakey="data"
          id="userId"
          label="fullName"
          params={{ joined: true }}
        >
          <RField
            name="owner"
            label={label}
            Component={Combobox}
            canSearch
            portal
            hasClear={false}
            validate={settings.validateOf("ownerUserId", true)}
          />
        </ComboboxData>
      ) : (
        <RField
          name="owner"
          label={label}
          Component={Combobox}
          items={defaultOwner ? [defaultOwner] : []}
          hasClear={false}
          validate={settings.validateOf("ownerUserId", true)}
        />
      ),
    }),
    description: (label) => ({
      key: "description",
      forceFull: true,
      node: (
        <RField
          name="description"
          label={label}
          Component={TextAreaInput}
          rows={4}
          placeholder="هرگونه توضیح اضافه در ارتباط با این فرصت فروش را اینجا وارد کنید."
          validate={settings.validateOf("description", false)}
        />
      ),
    }),
  };

  const fieldSlots = (() => {
    const built = settings.fields.flatMap((setting) => {
      if (!(setting.alwaysRequired || setting.visible)) return [];
      const build = slotBuilders[setting.field];
      if (!build) return [];
      const slot = build(setting.label || setting.field);
      return slot ? [slot] : [];
    });
    const compact = built.filter((slot) => !slot.forceFull);
    const wide = built.filter((slot) => Boolean(slot.forceFull));
    return [...compact, ...wide];
  })();

  if (settings.isLoading) {
    return <LoadingSpinner fullPage={false} className="min-h-60 w-full" />;
  }

  const form = (
    <RForm
      className="gap-24x flex flex-col items-start"
      methods={methods}
      onSubmit={handleSubmit}
    >
      <div className="pb-12x flex w-full flex-col items-start justify-between md:flex-row md:items-center md:pb-0">
        <div className="gap-16x md:gap-2x flex flex-col">
          <h6 className="heading-b6 text-font-default">افزودن فرصت فروش</h6>
          <p className="body-base text-font-neutral">
            پرونده مشتری را در چند قدم کوتاه ثبت کنید
          </p>
        </div>
        <Button
          shape="rounded"
          color="ghost"
          className="hidden md:block"
          onPress={onCancel}
          iconLeft={<IconClose />}
          aria-label="بستن"
        />
      </div>
      <div className="gap-16x grid w-full grid-cols-1 md:grid-cols-2">
        {withOddLastFullWidth(fieldSlots).map((slot) => (
          <div
            key={slot.key}
            className={cn(slot.full && "md:col-span-2")}
          >
            {slot.node}
          </div>
        ))}
      </div>
      <div className="gap-16x pt-12x border-border-subtle grid w-full border-t border-dashed md:grid-cols-2">
        <Button
          size="lg"
          color="primary"
          type="submit"
          className="md:order-2"
          isPending={isPending}
          planLocked={!canWriteCrm} planFeature="crm"
        >
          ثبت فرصت فروش
        </Button>
        <Button
          size="lg"
          color="ghost"
          onPress={() => {
            methods.reset(getDefaultValues());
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
      {form}
      {!isCustomerLocked && (
        <AddCustomerModal
          ref={addCustomerRef}
          onCreated={(customer) =>
            methods.setValue("customer", customer, {
              shouldDirty: true,
              shouldValidate: true,
            })
          }
        />
      )}
    </>
  );
}

"use client";

import { useAccountingWrite } from "@/modules/dashboard/subscription/useAccountingWrite";

import ModalFooter from "@/components/modals/ModalFooter";
import ModalHeader from "@/components/modals/ModalHeader";
import { useEffect, useRef } from "react";
import { useForm, useWatch } from "react-hook-form";
import Checkbox from "st/components/Form/Checkbox";
import CheckboxGroup from "st/components/Form/CheckboxGroup/CheckBoxGroup";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextInput from "st/components/Form/TextInput";
import Toggle from "st/components/Form/Toggle";
import { ResponsiveModal } from "st/components/Modal";
import Spinner from "st/components/Spinner";
import { GetApi, SendApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { useApiMutation, useApiQuery } from "st/hooks/useApi";
import { multiplyValidator } from "st/utils/utils";
import {
  getPartyRoles,
  PARTY_ROLE_META,
  type AccountingParty,
  type PartyRole,
} from "./parties.types";

type PartyDetailResponse = AccountingParty | { data: AccountingParty };

const unwrapParty = (response?: PartyDetailResponse | null) => {
  if (!response) return null;
  return "data" in response ? response.data : response;
};

const ROLE_VALUES = Object.keys(PARTY_ROLE_META) as PartyRole[];
const ROLE_OPTIONS = [
  { value: "all", label: "همه" },
  ...ROLE_VALUES.map((value) => ({
    value,
    label: PARTY_ROLE_META[value].label,
  })),
];

type FormValues = {
  name: string;
  mobile: string;
  isActive: boolean;
  hasPriorBalance: boolean;
  roles: string[];
};

const EMPTY_VALUES: FormValues = {
  name: "",
  mobile: "",
  isActive: true,
  hasPriorBalance: false,
  roles: [],
};

type CreatedParty = Pick<AccountingParty, "id" | "name">;

type PartyFormPayload =
  | AccountingParty
  | { defaultRole?: PartyRole };

type Props = {
  ref: ModalRefType;
  onCreated?: (party: CreatedParty) => void;
  onCreatedWithPriorBalance?: (party: CreatedParty) => void;
};

const isPartyEdit = (
  payload?: PartyFormPayload | null,
): payload is AccountingParty =>
  !!payload && "id" in payload && typeof payload.id === "string" && !!payload.id;

const createDefaults = (payload?: PartyFormPayload | null): FormValues => {
  const role =
    payload && "defaultRole" in payload && payload.defaultRole
      ? payload.defaultRole
      : null;
  return {
    ...EMPTY_VALUES,
    roles: role ? [role] : [],
  };
};

const createdParty = (response: unknown, body: unknown): CreatedParty | null => {
  const record = response as {
    data?: { id?: string; name?: string };
    id?: string;
    name?: string;
  };
  const source = record?.data ?? record;
  if (source?.id == null) return null;
  const submittedName = (body as { name?: string })?.name ?? "";
  return {
    id: String(source.id),
    name: source.name || submittedName,
  };
};

export default function AccountingPartyFormModal({
  ref,
  onCreated,
  onCreatedWithPriorBalance,
}: Props) {
  const canWrite = useAccountingWrite();
  const methods = useForm<FormValues>({ defaultValues: EMPTY_VALUES });
  const selectedRoles = useWatch({ control: methods.control, name: "roles" });
  const pendingPriorBalanceRef = useRef(false);

  const { isOpen, close, payload } = useModalController<PartyFormPayload>({
    ref,
    onOpen: (next) => {
      pendingPriorBalanceRef.current = false;
      methods.reset(createDefaults(next));
    },
    onClose: () => {
      pendingPriorBalanceRef.current = false;
      methods.reset(EMPTY_VALUES);
    },
  });

  const isEdit = isPartyEdit(payload);
  const party = isEdit ? payload : null;
  const partyId = party?.id ?? "";
  const detailKey = GetApi.accountingParty.key(partyId);

  const { data: detailResponse, isLoading: isDetailLoading } =
    useApiQuery<PartyDetailResponse>({
      url: GetApi.accountingParty.url(partyId),
      queryKey: detailKey,
      queryOptions: { enabled: isOpen && isEdit && !!partyId },
    });

  const detailParty = unwrapParty(detailResponse) ?? party;

  useEffect(() => {
    if (!isOpen || !isEdit || !detailParty) return;

    const roles = getPartyRoles(detailParty);
    methods.reset({
      name: detailParty.name ?? "",
      mobile: detailParty.mobile ?? "",
      isActive: detailParty.isActive,
      hasPriorBalance: false,
      roles:
        roles.length === ROLE_VALUES.length ? ["all", ...roles] : roles,
    });
  }, [isOpen, isEdit, detailParty, methods]);

  const { mutate, isPending } = useApiMutation({
    url: isEdit
      ? SendApi.editAccountingParty(partyId)
      : SendApi.createAccountingParty,
    method: isEdit ? "PATCH" : "POST",
    successMessage: isEdit
      ? "اطلاعات شخص با موفقیت ویرایش شد"
      : "شخص با موفقیت افزوده شد",
    invalidateQueries: [
      GetApi.accountingParties.key,
      GetApi.accountingPartiesSummary.key,
      ...(isEdit ? [detailKey] : []),
    ],
    onSuccess: (response, body) => {
      const openPriorBalance = pendingPriorBalanceRef.current;
      pendingPriorBalanceRef.current = false;
      close();

      if (isEdit) return;

      const created = createdParty(response, body);
      if (!created) return;

      onCreated?.(created);
      if (openPriorBalance) onCreatedWithPriorBalance?.(created);
    },
  });

  const handleOpenChange = (open: boolean) => {
    if (!open) close();
  };

  const handleRolesChange = (selected: string[]) => {
    const hadAll = selectedRoles.includes("all");
    const hasAll = selected.includes("all");
    const individualRoles = selected.filter((role) => role !== "all");

    if (hadAll !== hasAll) {
      methods.setValue("roles", hasAll ? ["all", ...ROLE_VALUES] : []);
    } else if (individualRoles.length === ROLE_VALUES.length) {
      methods.setValue("roles", ["all", ...ROLE_VALUES]);
    } else {
      methods.setValue("roles", individualRoles);
    }
  };

  const handleSubmit = (values: FormValues) => {
    const roles = values.roles.filter((role) => role !== "all") as PartyRole[];
    pendingPriorBalanceRef.current = !isEdit && values.hasPriorBalance;
    mutate({
      name: values.name,
      mobile: values.mobile,
      isCustomer: roles.includes("customer"),
      isSupplier: roles.includes("supplier"),
      isPersonnel: roles.includes("personnel"),
      isActive: values.isActive,
    });
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      modalClassName="max-w-[600px]"
      modalName="accounting-party-form"
    >
      <RForm
        methods={methods}
        onSubmit={handleSubmit}
        className="gap-24x flex flex-col"
      >
        <ModalHeader
          title={isEdit ? "ویرایش اطلاعات شخص" : "افزودن شخص"}
          description={
            isEdit ? "اطلاعات شخص را ویرایش کنید." : "اطلاعات شخص را وارد کنید."
          }
          onOpenChange={handleOpenChange}
        />
        {isEdit && isDetailLoading ? (
          <div className="py-48x flex items-center justify-center">
            <Spinner />
          </div>
        ) : (
          <>
            <div className="gap-16x flex flex-col">
              <RField
                name="name"
                label="نام و نام‌خانوادگی"
                placeholder="علی رضایی"
                Component={TextInput}
                validate={validators.required}
              />
              <RField
                name="mobile"
                label="شماره تماس"
                placeholder="09112345678"
                Component={TextInput}
                number
                hasSeparator={false}
                maxLength={11}
                validate={multiplyValidator([
                  validators.required,
                  validators.mobileNumber,
                ])}
              />
              <RField
                name="isActive"
                label="وضعیت"
                Component={Toggle}
                activeText="فعال"
                inactiveText="غیرفعال"
              />
              <RField
                name="roles"
                label="نقش در این کسب‌و‌کار"
                Component={CheckboxGroup}
                options={ROLE_OPTIONS}
                orientation="horizontal"
                CheckBoxWrapperClassName="gap-16x"
                onChange={handleRolesChange}
                validate={validators.required}
              />
              {!isEdit ? (
                <>
                  <div className="bg-border-subtle h-px w-full" />
                  <div className="gap-8x flex flex-col">
                    <RField
                      name="hasPriorBalance"
                      label="کاربر از قبل بدهکاری - بستانکاری دارد"
                      Component={Checkbox}
                    />
                    <p className="text-font-accent body-base">
                      در صورتی که این کاربر از قبل بدهکاری - بستانکاری دارد این
                      گزینه را انتخاب کنید تا بعد از ذخیره و ثبت کاربر به
                      فرآیند افزودن بدهکاری - بستانکاری هدایت شوید.
                    </p>
                  </div>
                </>
              ) : null}
            </div>
            <ModalFooter
              onOpenChange={handleOpenChange}
              cancelButtonText="لغو و بازگشت"
              submitButtonText={isEdit ? "ذخیره تغییرات" : "افزودن کاربر"}
              isPending={isPending}
              planLocked={!canWrite} planFeature="accounting"
            />
          </>
        )}
      </RForm>
    </ResponsiveModal>
  );
}

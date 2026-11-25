"use client";

import ModalFooter from "@/components/modals/ModalFooter";
import ModalHeader from "@/components/modals/ModalHeader";
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import CheckboxGroup from "st/components/Form/CheckboxGroup/CheckBoxGroup";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextInput from "st/components/Form/TextInput";
import Toggle from "st/components/Form/Toggle";
import { ResponsiveModal } from "st/components/Modal";
import { GetApi, SendApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { useApiMutation } from "st/hooks/useApi";
import { multiplyValidator } from "st/utils/utils";
import {
  PARTY_ROLE_META,
  type AccountingParty,
  type PartyRole,
} from "./parties.types";

const ROLE_VALUES = Object.keys(PARTY_ROLE_META) as PartyRole[];
const ROLE_OPTIONS = [
  { value: "all", label: "همه" },
  ...ROLE_VALUES.map((value) => ({
    value,
    label: PARTY_ROLE_META[value].label,
  })),
];

type FormValues = {
  fullName: string;
  phone: string;
  isActive: boolean;
  roles: string[];
};

const EMPTY_VALUES: FormValues = {
  fullName: "",
  phone: "",
  isActive: true,
  roles: [],
};

type Props = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  party?: AccountingParty | null;
};

export default function AccountingPartyFormModal({
  isOpen,
  onOpenChange,
  party = null,
}: Props) {
  const isEdit = !!party;
  const methods = useForm<FormValues>({ defaultValues: EMPTY_VALUES });
  const selectedRoles = useWatch({ control: methods.control, name: "roles" });

  useEffect(() => {
    if (!isOpen) return;
    if (!party) {
      methods.reset(EMPTY_VALUES);
      return;
    }
    methods.reset({
      fullName: party.fullName ?? "",
      phone: party.phone ?? "",
      isActive: party.status !== "inactive",
      roles: party.role ? [party.role] : [],
    });
  }, [isOpen, party, methods]);

  const { mutate, isPending } = useApiMutation({
    url: isEdit
      ? SendApi.editAccountingParty(party!.id)
      : SendApi.createAccountingParty,
    method: isEdit ? "PATCH" : "POST",
    successMessage: isEdit
      ? "اطلاعات شخص با موفقیت ویرایش شد"
      : "شخص با موفقیت افزوده شد",
    invalidateQueries: [
      GetApi.accountingParties.key,
      GetApi.accountingPartiesSummary.key,
    ],
    onSuccess: () => {
      onOpenChange(false);
      methods.reset(EMPTY_VALUES);
    },
  });

  const handleOpenChange = (open: boolean) => {
    if (!open) methods.reset(EMPTY_VALUES);
    onOpenChange(open);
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
    mutate({
      fullName: values.fullName,
      phone: values.phone,
      status: values.isActive ? "active" : "inactive",
      roles,
    });
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      modalClassName="w-[600px]"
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
            isEdit
              ? "اطلاعات شخص را ویرایش کنید."
              : "اطلاعات شخص را وارد کنید."
          }
          onOpenChange={handleOpenChange}
        />
        <div className="gap-16x flex flex-col">
          <RField
            name="fullName"
            label="نام و نام‌خانوادگی"
            placeholder="علی رضایی"
            Component={TextInput}
            validate={validators.required}
          />
          <RField
            name="phone"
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
        </div>
        <ModalFooter
          onOpenChange={handleOpenChange}
          cancelButtonText="لغو و بازگشت"
          submitButtonText={isEdit ? "ذخیره تغییرات" : "افزودن کاربر"}
          isPending={isPending}
        />
      </RForm>
    </ResponsiveModal>
  );
}

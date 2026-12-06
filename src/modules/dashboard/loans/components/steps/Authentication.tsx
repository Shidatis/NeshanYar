"use client";
import AddCustomerModal from "@/components/modals/AddCustomerModal";
import {
  isCustomerDetail,
  type CustomerDetailResponse,
} from "@/modules/dashboard/customers/details/customer";
import {
  NEW_LOAN_STEP_FIELDS,
  type NewLoanForm,
} from "@/modules/dashboard/loans/new/newLoan.types";
import { IconUserPlus } from "icons";
import { useEffect, useState } from "react";
import { useFormContext } from "react-hook-form";
import Button from "st/components/Button";
import Combobox from "st/components/Form/Combobox/Combobox";
import ComboboxData from "st/components/Form/ComboboxData";
import RField from "st/components/Form/RField";
import TextInput from "st/components/Form/TextInput";
import { GetApi, SendApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { useModalRef } from "st/hooks/ModalRef";
import { useApiMutation, useApiQuery } from "st/hooks/useApi";
import { multiplyValidator } from "st/utils/utils";
import LoanStepShell from "../LoanStepShell";

type AuthenticationResponse = {
  meeta: string;
  data: {
    matched: boolean;
    nationalCode: string;
    mobile: string;
  };
};

const Authentication = ({
  lockedCustomerId,
  onSuccess,
}: {
  lockedCustomerId?: string | null;
  onSuccess: () => void;
}) => {
  const [result, setResult] = useState<"idle" | "success" | "error">("idle");
  const addCustomerRef = useModalRef();
  const isCustomerLocked = Boolean(lockedCustomerId);
  const { trigger, getValues, setValue } = useFormContext<NewLoanForm>();

  const { data: customerResponse } = useApiQuery<CustomerDetailResponse>({
    url: lockedCustomerId ? GetApi.customer.url(lockedCustomerId) : "",
    queryKey: lockedCustomerId
      ? GetApi.customer.key(lockedCustomerId)
      : ["customer"],
    queryOptions: { enabled: Boolean(lockedCustomerId) },
  });

  const lockedCustomer = customerResponse
    ? isCustomerDetail(customerResponse)
      ? customerResponse
      : customerResponse.data
    : undefined;

  useEffect(() => {
    if (!lockedCustomer) return;
    setValue(
      "customer",
      { id: lockedCustomer.id, label: lockedCustomer.fullName },
      { shouldValidate: true },
    );
    setValue("customerId", lockedCustomer.id, { shouldValidate: true });
    setValue("fullName", lockedCustomer.fullName, { shouldValidate: true });
    setValue("mobile", lockedCustomer.primaryPhone ?? "", {
      shouldValidate: true,
    });
  }, [lockedCustomer, setValue]);

  const { mutate: authenticateCustomer, isPending } =
    useApiMutation<AuthenticationResponse>({
      url: SendApi.authenticateCustomer,
      method: "POST",
      onSuccess: (data) => {
        if (data.data.matched) {
          const { nationalCode, customer } = getValues();
          setValue("identityNumber", nationalCode);
          if (customer?.label) {
            setValue("fullName", String(customer.label));
          }
          setResult("success");
          setTimeout(() => onSuccess(), 800);
        } else {
          setResult("error");
        }
      },
      onError: () => {
        setResult("error");
      },
    });

  const handleAuthenticate = async () => {
    setResult("idle");
    const isValid = await trigger([...NEW_LOAN_STEP_FIELDS.authentication]);
    if (!isValid) return;

    const { nationalCode, mobile, customer } = getValues();
    if (customer?.id != null) {
      setValue("customerId", String(customer.id));
    }
    if (customer?.label) {
      setValue("fullName", String(customer.label));
    }
    setValue("identityNumber", nationalCode);
    authenticateCustomer({ nationalCode, mobile });
  };

  return (
    <>
      <div className="gap-24x flex w-full flex-col md:w-163.75">
        <LoanStepShell
          title="احراز هویت"
          footer={
            <div className="border-border-subtle pt-16x flex justify-end border-t">
              <Button
                type="button"
                isPending={isPending}
                onPress={() => void handleAuthenticate()}
              >
                بررسی و احراز هویت
              </Button>
            </div>
          }
        >
          <div className="p-12x rounded-10r bg-surface accentSubtle border-border-accent border">
            <h5 className="heading-5 text-font-accent">
              ! لطفا مشتری خود را انتخاب و کد ملی مرتبط با شماره موبایل ثبت شده
              جهت استعلام رو وارد کنید.
            </h5>
          </div>
          {result === "error" && (
            <h5 className="heading-5 text-font-error">
              احراز هویت انجام نشد.
              <br />
              لطفاً از صحت کد ملی و شماره تماس واردشده و تطابق آن‌ها با اطلاعات
              ثبت‌شده اطمینان حاصل کنید.{" "}
            </h5>
          )}
          {result === "success" && (
            <h5 className="heading-5 text-font-success">
              احراز هویت با موفقیت انجام شد. در حال انتقال به صفحه انتخاب طرح
              هستید.{" "}
            </h5>
          )}
          <div className="gap-16x flex flex-col">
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
                label="انتخاب مشتری"
                Component={Combobox}
                placeholder="مشتری را انتخاب کنید"
                canSearch
                portal
                hasClear={!isCustomerLocked}
                isDisabled={isCustomerLocked}
                validate={validators.required}
                emptyAction={
                  isCustomerLocked
                    ? undefined
                    : {
                        title: "مشتری پیدا نشد!",
                        description:
                          "برای افزودن مشتری، روی دکمه + کلیک کنید.",
                        icon: <IconUserPlus width={16} height={16} />,
                        tooltip: "افزودن مشتری",
                        onAction: () => addCustomerRef.current.open(),
                      }
                }
                onChange={(value) => {
                  if (isCustomerLocked) return;
                  setValue(
                    "customerId",
                    value?.id != null ? String(value.id) : "",
                  );
                  setValue(
                    "fullName",
                    value?.label != null ? String(value.label) : "",
                  );
                  setValue(
                    "mobile",
                    typeof value?.primaryPhone === "string"
                      ? value.primaryPhone
                      : "",
                    { shouldValidate: true },
                  );
                }}
              />
            </ComboboxData>
            <RField
              Component={TextInput}
              name="nationalCode"
              label="کد ملی"
              placeholder="کدملی مطابق با شماره تماس را وارد کنید"
              validate={multiplyValidator([
                validators.required,
                validators.nationalCode,
              ])}
              onChange={(value) => {
                setValue(
                  "identityNumber",
                  typeof value === "string" ? value : String(value ?? ""),
                );
              }}
            />
            <RField
              Component={TextInput}
              name="mobile"
              label="شماره تماس"
              placeholder="شماره تماس مطابق با کدملی را وارد کنید"
              isDisabled={isCustomerLocked}
              validate={multiplyValidator([
                validators.required,
                validators.mobileNumber,
              ])}
            />
          </div>
        </LoanStepShell>
      </div>

      {!isCustomerLocked && (
        <AddCustomerModal
          ref={addCustomerRef}
          onCreated={(customer) => {
            setValue("customer", customer, {
              shouldDirty: true,
              shouldValidate: true,
            });
            setValue("customerId", String(customer.id));
            setValue("fullName", String(customer.label ?? ""), {
              shouldDirty: true,
              shouldValidate: true,
            });
            setValue("mobile", customer.primaryPhone ?? "", {
              shouldDirty: true,
              shouldValidate: true,
            });
          }}
        />
      )}
    </>
  );
};

export default Authentication;

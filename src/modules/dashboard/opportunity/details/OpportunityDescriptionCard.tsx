"use client";

import DetailCard, {
  type DetailField,
} from "@/modules/dashboard/components/DetailCard";
import type { SalesOpDetail } from "@/modules/dashboard/opportunity/opportunity.types";
import { useEditSalesOp } from "@/modules/dashboard/opportunity/useSalesOpportunities";
import { useFormSettings } from "@/modules/dashboard/settings/form-settings/useFormSettings";
import { IconBillList } from "icons";
import { useState } from "react";
import { useForm } from "react-hook-form";
import Button from "st/components/Button";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextAreaInput from "st/components/Form/TextAreaInput";
import LoadingSpinner from "st/components/LoadingSpinner";
import { cn } from "st/utils/utils";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";
import { useNotifyPlanLock } from "@/modules/dashboard/subscription/planLockNotice";

type DescriptionInfo = {
  description: string;
};

type DescriptionEditForm = {
  description: string;
};

type Props = {
  opportunity: SalesOpDetail;
  className?: string;
};

const textOf = (value: unknown) =>
  typeof value === "string" && value.trim() ? value.trim() : "";

const OpportunityDescriptionCard = ({ opportunity, className }: Props) => {
  const { canOperate } = usePlanAccess();
  const canWriteCrm = canOperate("crm");
  const notifyPlanLock = useNotifyPlanLock();
  const settings = useFormSettings("sales_opportunity");
  const descriptionLabel = settings.labelOf("description", "توضیحات");
  const trimmed = textOf(opportunity.description);
  const hasDescription = Boolean(trimmed);
  const [isEditing, setIsEditing] = useState(false);

  const methods = useForm<DescriptionEditForm>({
    defaultValues: { description: trimmed },
  });

  const { mutate: updateOpportunity, isPending } = useEditSalesOp(
    opportunity.id,
    { onSuccess: () => setIsEditing(false) },
  );

  const data: DescriptionInfo = {
    description: trimmed,
  };

  const fields: DetailField<DescriptionInfo>[] = [
    {
      field: "description",
      label: descriptionLabel,
      cols: 2,
      render: ({ value }) => {
        const text = typeof value === "string" ? value.trim() : "";
        if (!text) {
          return "هنوز هیچ توضیحی برای این فرصت فروش یادداشت نشده است.";
        }
        return <span className="whitespace-pre-wrap">{text}</span>;
      },
      renderField: () => (
        <RField
          name="description"
          label={descriptionLabel}
          Component={TextAreaInput}
          rows={4}
          size="sm"
          validate={settings.validateOf("description", false)}
        />
      ),
    },
  ];

  if (settings.isLoading) {
    return <LoadingSpinner fullPage={false} className="min-h-40 w-full" />;
  }

  if (!settings.isVisible("description", false)) {
    return null;
  }

  const startEdit = () => {
    if (!canWriteCrm) {
      notifyPlanLock?.("crm");
      return;
    }
    methods.reset({ description: textOf(opportunity.description) });
    setIsEditing(true);
  };

  const cancelEdit = () => {
    methods.reset({ description: textOf(opportunity.description) });
    setIsEditing(false);
  };

  const handleSave = (form: DescriptionEditForm) => {
    if (!opportunity.id || !opportunity.ownerUserId) return;

    updateOpportunity({
      title: opportunity.title,
      approximateValueToman: opportunity.approximateValueToman,
      customerId: opportunity.customerId ?? null,
      ownerUserId: opportunity.ownerUserId,
      description: textOf(form.description) || null,
      stage: opportunity.stage,
      customerPhone: textOf(opportunity.customerPhone) || null,
      customerType: textOf(opportunity.customerType) || null,
    });
  };

  return (
    <RForm methods={methods} onSubmit={handleSave} className="w-full">
      <DetailCard
        title="توضیح در مورد فرصت فروش"
        icon={<IconBillList />}
        data={data}
        fields={fields}
        isEditing={isEditing}
        className={cn("h-fit", className)}
        viewFooter={
          <Button
            type="button"
            color="ghost"
            onPress={startEdit}
            planLocked={!canWriteCrm} planFeature="crm"
          >
            {hasDescription ? "ویرایش توضیح کوتاه" : "افزودن توضیح کوتاه"}
          </Button>
        }
        editFooter={
          <div className="gap-8x flex flex-wrap items-center justify-between">
            <Button type="button" color="ghost" onPress={cancelEdit}>
              لغو ویرایش
            </Button>
            <Button
              type="submit"
              isPending={isPending}
              isDisabled={!opportunity.id}
            >
              ذخیره تغییرات
            </Button>
          </div>
        }
      />
    </RForm>
  );
};

export default OpportunityDescriptionCard;

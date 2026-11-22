"use client";

import { useEffect, useState } from "react";
import ModalHeader from "@/components/modals/ModalHeader";
import type { SalesOpAction } from "@/modules/dashboard/opportunity/opportunity.types";
import Button from "st/components/Button";
import Combobox, {
  type ComboOption,
} from "st/components/Form/Combobox/Combobox";
import { Modal } from "st/components/Modal";
import { toJalali } from "st/utils/utils";

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  opportunityTitle: string;
  actions: SalesOpAction[];
  onConfirm: (actionId: string) => void;
};

const dueDateLabel = (dueAt: string) => {
  const parts = toJalali(dueAt, true, true);
  return typeof parts === "string" ? "" : parts.date;
};

const toActionOptions = (actions: SalesOpAction[]): ComboOption[] => {
  const titleCounts = new Map<string, number>();
  for (const action of actions) {
    const title = action.title.trim();
    titleCounts.set(title, (titleCounts.get(title) ?? 0) + 1);
  }

  return [...actions]
    .sort((a, b) => a.dueAt.localeCompare(b.dueAt))
    .map((action) => {
      const title = action.title.trim();
      const date =
        (titleCounts.get(title) ?? 0) > 1 ? dueDateLabel(action.dueAt) : "";
      return {
        id: action.id,
        label: date ? `${action.title} — ${date}` : action.title,
      };
    });
};

const SelectFollowUpActionModal = ({
  isOpen,
  onOpenChange,
  opportunityTitle,
  actions,
  onConfirm,
}: Props) => {
  const [selected, setSelected] = useState<ComboOption | null>(null);
  const options = toActionOptions(actions);

  useEffect(() => {
    if (!isOpen) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSelected(null);
  }, [isOpen, actions]);

  const submit = () => {
    if (!selected) return;
    onConfirm(String(selected.id));
  };

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      modalName="ثبت پیگیری"
      modalClassName="w-[516px] max-w-[92vw]"
    >
      <ModalHeader
        title="ثبت پیگیری"
        description={opportunityTitle}
        onOpenChange={onOpenChange}
      />
      <p className="body-base text-font-default text-center">
        اقدام مورد نظر را برای پیگیری انتخاب کنید
      </p>
      <Combobox
        items={options}
        value={selected}
        onChange={setSelected}
        placeholder="انتخاب اقدام"
        portal
        canSearch
      />
      <div className="gap-16x flex w-full">
        <Button
          type="button"
          color="ghost"
          className="flex-1"
          onPress={() => onOpenChange(false)}
        >
          لغو و بازگشت
        </Button>
        <Button
          type="button"
          className="flex-1"
          isDisabled={!selected}
          onPress={submit}
        >
          تایید و ادامه
        </Button>
      </div>
    </Modal>
  );
};

export default SelectFollowUpActionModal;

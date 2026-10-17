"use client";

import { useEffect, useState } from "react";
import Combobox, { ComboOption } from "st/components/Form/Combobox/Combobox";
import Button from "st/components/Button";
import { Modal } from "st/components/Modal";
import type { BoardMoveColumnOption } from "st/components/Board";

type ChangeStatusModalProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  columns: BoardMoveColumnOption[];
  currentColumnId: string;
  itemLabel?: string;
  onConfirm: (columnId: string) => void;
};

function toOption(column: BoardMoveColumnOption): ComboOption {
  return { id: column.id, label: column.title };
}

const ChangeStatusModal = ({
  isOpen,
  onOpenChange,
  columns,
  currentColumnId,
  itemLabel,
  onConfirm,
}: ChangeStatusModalProps) => {
  const current = columns.find((column) => column.id === currentColumnId);
  const [selected, setSelected] = useState<ComboOption | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSelected(current ? toOption(current) : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, currentColumnId]);

  const submit = () => {
    if (!selected) return;
    onConfirm(String(selected.id));
    onOpenChange(false);
  };

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      modalName="تغییر وضعیت"
      modalClassName="w-[480px]"
    >
      <div className="gap-8x flex flex-col">
        <h5 className="heading-b5 text-font-default">تغییر وضعیت</h5>
        {itemLabel ? (
          <p className="body-base text-font-neutral">{itemLabel}</p>
        ) : null}
      </div>
      <Combobox
        label="وضعیت"
        items={columns.map(toOption)}
        value={selected}
        onChange={setSelected}
        portal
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
          isDisabled={!selected || selected.id === currentColumnId}
          onPress={submit}
        >
          تایید
        </Button>
      </div>
    </Modal>
  );
};

export default ChangeStatusModal;

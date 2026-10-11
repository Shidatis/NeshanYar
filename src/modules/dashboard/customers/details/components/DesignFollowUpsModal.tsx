"use client";

import { IconAdd, IconClose } from "icons";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import Button from "st/components/Button";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextAreaInput from "st/components/Form/TextAreaInput";
import TextInput from "st/components/Form/TextInput";
import { ResponsiveModal } from "st/components/Modal";
import { Column, TableResponsiveOffline } from "st/components/Table";
import { e2p } from "st/utils/parser";
import { toJalali } from "st/utils/utils";

export type DesignFollowUp = {
  id: string;
  title: string;
  description: string;
  createdAt: string;
};

type FollowUpForm = {
  title: string;
  description: string;
};

type View = "list" | "add" | "detail";

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  designTitle: string;
  followUps: DesignFollowUp[];
  onChangeFollowUps: (next: DesignFollowUp[]) => void;
};

const NOTE_MAX = 1000;

const DesignFollowUpsModal = ({
  isOpen,
  onOpenChange,
  designTitle,
  followUps,
  onChangeFollowUps,
}: Props) => {
  const [view, setView] = useState<View>("list");
  const [selected, setSelected] = useState<DesignFollowUp | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  const methods = useForm<FollowUpForm>({
    defaultValues: { title: "", description: "" },
  });
  const noteValue = useWatch({ control: methods.control, name: "description" });
  const noteLength = noteValue?.length ?? 0;

  useEffect(() => {
    if (!isOpen) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setView("list");
      setSelected(null);
      setEditingId(null);
      methods.reset({ title: "", description: "" });
    }
  }, [isOpen, methods]);

  const rows = followUps;

  const close = () => onOpenChange(false);

  const goToList = () => {
    setView("list");
    setSelected(null);
    setEditingId(null);
    methods.reset({ title: "", description: "" });
  };

  const openAdd = () => {
    setEditingId(null);
    methods.reset({ title: "", description: "" });
    setView("add");
  };

  const openDetail = (item: DesignFollowUp) => {
    setSelected(item);
    setView("detail");
  };

  const openEdit = () => {
    if (!selected) return;
    setEditingId(selected.id);
    methods.reset({
      title: selected.title,
      description: selected.description,
    });
    setView("add");
  };

  const handleSubmit = (data: FollowUpForm) => {
    const title = data.title.trim();
    const description = data.description.trim();
    if (!title || !description) return;

    if (editingId) {
      const next = followUps.map((item) =>
        item.id === editingId ? { ...item, title, description } : item,
      );
      onChangeFollowUps(next);
      setSelected({
        id: editingId,
        title,
        description,
        createdAt: selected?.createdAt ?? new Date().toISOString(),
      });
      setView("detail");
      setEditingId(null);
      return;
    }

    const created: DesignFollowUp = {
      id: `fu-${Date.now()}`,
      title,
      description,
      createdAt: new Date().toISOString(),
    };
    onChangeFollowUps([created, ...followUps]);
    goToList();
  };

  const columns: Column<DesignFollowUp>[] = [
    {
      field: "title",
      title: "عنوان",
      width: 120,
    },
    {
      field: "description",
      title: "توضیحات",
      hasFullSize: true,
    },
    {
      field: "createdAt",
      title: "تاریخ",
      width: 100,
      render: ({ rowData }) =>
        rowData.createdAt ? toJalali(rowData.createdAt) : "—",
    },
    {
      field: "ac",
      title: "عملیات",
      width: 100,
      hasFullSize: true,
      render: ({ rowData }) => (
        <Button color="ghost" size="sm" onPress={() => openDetail(rowData)}>
          مشاهده
        </Button>
      ),
    },
  ];

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      sheetBreakpoints={["xs", "sm"]}
      desktopModalClassName="w-[720px] max-w-[92vw]"
      modalName="design-follow-ups"
    >
      {view === "list" ? (
        <div className="gap-24x flex flex-col">
          <div className="gap-16x flex items-start justify-between">
            <div className="gap-2x flex min-w-0 flex-1 flex-col">
              <h6 className="heading-b6 text-font-default">پیگیری‌ها</h6>
              <p className="body-base text-font-neutral">
                {`پیگیری‌های انجام شده برای طرح ( ${designTitle} )`}
              </p>
            </div>
            <Button
              color="ghost"
              shape="rounded"
              iconOnly
              icon={<IconClose width={20} height={20} />}
              aria-label="close"
              onPress={close}
              className="hidden sm:inline-flex"
            />
          </div>

          <div className="gap-16x flex flex-col">
            <Button
              iconLeft={<IconAdd />}
              onPress={openAdd}
              className="w-full sm:w-fit sm:self-start"
            >
              ثبت پیگیری جدید
            </Button>

            <TableResponsiveOffline
              columns={columns}
              data={rows}
              className="min-w-0"
              emptyState={{
                title: "پیگیری‌ای ثبت نشده",
                subtitle: "با ثبت پیگیری جدید، یادداشت‌ها اینجا دیده می‌شوند.",
              }}
            />
          </div>

          <div className="border-border-subtle pt-12x border-t border-dashed">
            <Button color="ghost" className="w-full" onPress={close}>
              لغو و بازگشت
            </Button>
          </div>
        </div>
      ) : null}

      {view === "add" ? (
        <RForm
          methods={methods}
          onSubmit={handleSubmit}
          className="gap-24x flex flex-col"
        >
          <div className="gap-16x flex items-start justify-between">
            <div className="gap-2x flex min-w-0 flex-1 flex-col">
              <h6 className="heading-b6 text-font-default">
                {editingId ? "ویرایش یادداشت" : "ثبت پیگیری جدید"}
              </h6>
              <p className="body-base text-font-neutral">
                یادداشت مربوط به پیگیری این طرح را اینجا وارد کنید.
              </p>
            </div>
            <Button
              color="ghost"
              shape="rounded"
              iconOnly
              icon={<IconClose width={20} height={20} />}
              aria-label="close"
              onPress={goToList}
              className="hidden sm:inline-flex"
            />
          </div>

          <div className="gap-16x flex flex-col">
            <RField
              name="title"
              label="عنوان"
              Component={TextInput}
              placeholder="مثلا: تغییر طرح به علت اشتباه در حروف"
            />
            <RField
              name="description"
              label="متن یادداشت"
              Component={TextAreaInput}
              rows={5}
              placeholder="متن مربوط به این یادداشت را اینجا وارد کنید"
              description={`${e2p(String(NOTE_MAX))} / ${e2p(String(noteLength))}`}
            />
          </div>

          <div className="border-border-subtle gap-16x pt-12x grid grid-cols-1 border-t border-dashed sm:grid-cols-2">
            <Button type="submit" className="w-full">
              {editingId ? "ذخیره تغییرات" : "افزودن یادداشت"}
            </Button>
            <Button color="ghost" className="w-full" onPress={goToList}>
              لغو و بازگشت
            </Button>
          </div>
        </RForm>
      ) : null}

      {view === "detail" && selected ? (
        <div className="gap-24x flex flex-col">
          <div className="gap-2x flex flex-col">
            <h6 className="heading-b6 text-font-default">
              مشاهده / ویرایش یادداشت
            </h6>
            <p className="body-base text-font-neutral">{selected.title}</p>
          </div>

          <div className="gap-16x flex flex-col">
            <div className="gap-4x flex flex-col">
              <p className="heading-6 text-font-default">عنوان</p>
              <p className="body-Mbase text-font-default">{selected.title}</p>
            </div>
            <div className="gap-4x flex flex-col">
              <p className="heading-6 text-font-default">متن یادداشت</p>
              <p className="body-Mbase text-font-default whitespace-pre-wrap">
                {selected.description}
              </p>
            </div>
          </div>

          <div className="border-border-subtle gap-16x pt-12x grid grid-cols-1 border-t border-dashed sm:grid-cols-2">
            <Button className="w-full" onPress={openEdit}>
              ویرایش یادداشت
            </Button>
            <Button color="ghost" className="w-full" onPress={goToList}>
              لغو و بازگشت
            </Button>
          </div>
        </div>
      ) : null}
    </ResponsiveModal>
  );
};

export default DesignFollowUpsModal;

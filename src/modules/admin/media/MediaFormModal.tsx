"use client";

import ModalFooter from "@/components/modals/ModalFooter";
import ModalHeader from "@/components/modals/ModalHeader";
import { IconUpload } from "icons";
import { useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextAreaInput from "st/components/Form/TextAreaInput";
import TextInput from "st/components/Form/TextInput";
import { ResponsiveModal } from "st/components/Modal";
import { validators } from "st/constants/validators";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import {
  MEDIA_CATEGORY_OPTIONS,
  MEDIA_PAGE_OPTIONS,
  MEDIA_TYPE_LABEL,
  MEDIA_TYPE_OPTIONS,
  mediaCategoryLabel,
  mediaPageLabel,
} from "./media.static";
import type { MediaFormValues, MediaItem, MediaType } from "./media.types";

type MediaFormPayload = {
  mode: "create" | "edit";
  item?: MediaItem;
};

type Props = {
  ref: ModalRefType;
  onSubmit: (values: MediaFormValues, editingId?: string) => void;
};

const emptyValues = (): MediaFormValues => ({
  title: "",
  description: "",
  type: "image",
  category: "training",
  page: "guide",
  link: "",
  fileName: "",
  fileSize: "",
  imageSrc: "/images/public/home/hero/dashboard.webp",
});

const toFormValues = (item?: MediaItem): MediaFormValues => {
  if (!item) return emptyValues();
  return {
    title: item.title,
    description: item.description,
    type: item.type,
    category: item.category,
    page: item.page,
    link: item.link,
    fileName: item.fileName,
    fileSize: item.fileSize,
    imageSrc: item.imageSrc,
  };
};

const formatBytes = (size: number) => {
  if (size < 1024) return `${String(size)} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(2)} MB`;
};

const MediaFormModal = ({ ref, onSubmit }: Props) => {
  const { isOpen, setIsOpen, payload } = useModalController<MediaFormPayload>({
    ref,
  });
  const isEdit = payload?.mode === "edit";
  const title = isEdit ? "ویرایش رسانه" : "افزودن رسانه";

  const handleOpenChange = (open: boolean) => {
    if (!open) setIsOpen(false);
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      modalName={title}
      desktopModalClassName="w-full max-w-[600px]"
    >
      <div className="gap-24x flex flex-col">
        <ModalHeader
          title={title}
          description={
            isEdit
              ? "اطلاعات رسانه را ویرایش کنید. (فعلاً ذخیره استاتیک است)"
              : "رسانه جدید را ثبت کنید. (فعلاً ذخیره استاتیک است)"
          }
          onOpenChange={handleOpenChange}
        />
        {isOpen ? (
          <MediaForm
            key={payload?.item?.id ?? "create"}
            initial={toFormValues(payload?.item)}
            submitButtonText={isEdit ? "ذخیره تغییرات" : "افزودن رسانه"}
            onOpenChange={handleOpenChange}
            onSubmit={(values) => {
              onSubmit(values, payload?.item?.id);
              setIsOpen(false);
            }}
          />
        ) : null}
      </div>
    </ResponsiveModal>
  );
};

const MediaForm = ({
  initial,
  submitButtonText,
  onOpenChange,
  onSubmit,
}: {
  initial: MediaFormValues;
  submitButtonText: string;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: MediaFormValues) => void;
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const methods = useForm<MediaFormValues>({
    defaultValues: initial,
  });
  const fileName = methods.watch("fileName");
  const fileSize = methods.watch("fileSize");

  useEffect(() => {
    methods.reset(initial);
  }, [initial, methods]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    methods.setValue("fileName", file.name, { shouldDirty: true });
    methods.setValue("fileSize", formatBytes(file.size), { shouldDirty: true });
    if (file.type.startsWith("image/")) {
      const objectUrl = URL.createObjectURL(file);
      methods.setValue("imageSrc", objectUrl, { shouldDirty: true });
    }
    if (file.type.startsWith("video/")) {
      methods.setValue("type", "video", { shouldDirty: true });
    } else if (file.type.startsWith("image/")) {
      methods.setValue("type", "image", { shouldDirty: true });
    } else {
      methods.setValue("type", "document", { shouldDirty: true });
    }
  };

  return (
    <RForm
      methods={methods}
      onSubmit={onSubmit}
      className="gap-16x flex flex-col"
    >
      <RField
        name="title"
        label="عنوان"
        Component={TextInput}
        placeholder="عنوان رسانه را وارد کنید"
        validate={validators.required}
      />
      <div className="gap-16x grid grid-cols-1 sm:grid-cols-2">
        <RField
          name="type"
          label="نوع رسانه"
          Component={ComboboxById}
          items={MEDIA_TYPE_OPTIONS.filter((item) => item.id !== "all")}
          placeholder="نوع را انتخاب کنید"
          validate={validators.required}
          portal
        />
        <RField
          name="category"
          label="دسته‌بندی"
          Component={ComboboxById}
          items={MEDIA_CATEGORY_OPTIONS.filter((item) => item.id !== "all")}
          placeholder="دسته را انتخاب کنید"
          validate={validators.required}
          portal
        />
      </div>
      <RField
        name="page"
        label="صفحه نمایش"
        Component={ComboboxById}
        items={[...MEDIA_PAGE_OPTIONS]}
        placeholder="صفحه را انتخاب کنید"
        validate={validators.required}
        portal
      />
      <RField
        name="description"
        label="توضیحات"
        Component={TextAreaInput}
        rows={3}
        placeholder="توضیح کوتاه درباره این رسانه"
      />
      <RField
        name="link"
        label="لینک"
        Component={TextInput}
        placeholder="https://..."
      />

      <div className="gap-8x flex flex-col">
        <span className="heading-b6 text-font-default">فایل</span>
        <button
          type="button"
          className="border-border-brandSubtle bg-surface-brandSubtle gap-8x rounded-12r p-24x flex cursor-pointer flex-col items-center border border-dashed"
          onClick={() => fileInputRef.current?.click()}
        >
          <IconUpload width={28} height={28} className="text-font-brand" />
          <span className="heading-6 text-font-default">
            فایل را انتخاب کنید یا اینجا رها کنید
          </span>
          <span className="body-base text-font-neutral">
            فعلاً فقط در فرانت نگه‌داری می‌شود؛ API هنوز وصل نیست.
          </span>
          {(fileName || fileSize) && (
            <span className="body-base text-font-brand">
              {[fileName, fileSize].filter(Boolean).join(" · ")}
            </span>
          )}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={handleFileChange}
        />
      </div>

      <ModalFooter
        onOpenChange={onOpenChange}
        submitButtonText={submitButtonText}
      />
    </RForm>
  );
};

export const buildMediaItemFromForm = (
  values: MediaFormValues,
  id: string,
  existing?: MediaItem,
): MediaItem => {
  const type = (values.type ?? "image") as MediaType;
  const category = values.category ?? "training";
  const page = values.page ?? "guide";

  return {
    id,
    title: values.title.trim(),
    description: values.description.trim(),
    type,
    typeLabel: MEDIA_TYPE_LABEL[type],
    category,
    categoryLabel: mediaCategoryLabel(category),
    page,
    pageLabel: mediaPageLabel(page),
    date:
      existing?.date ??
      new Date().toISOString().slice(0, 10).split("-").reverse().join("/"),
    fileSize: values.fileSize || existing?.fileSize || "—",
    fileName: values.fileName || existing?.fileName || "file",
    imageSrc: values.imageSrc || existing?.imageSrc || "",
    link: values.link.trim() || existing?.link || "",
  };
};

export default MediaFormModal;

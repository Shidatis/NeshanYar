"use client";

import ModalFooter from "@/components/modals/ModalFooter";
import ModalHeader from "@/components/modals/ModalHeader";
import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { useForm, type UseFormReturn } from "react-hook-form";
import type { ComboOption } from "st/components/Form/Combobox/Combobox";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextInput from "st/components/Form/TextInput";
import { ResponsiveModal } from "st/components/Modal";
import { GetApi, SendApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { useApiMutation, useApiQuery } from "st/hooks/useApi";
import { formatMediaBytes, mediaAltText } from "./media.format";
import type {
  MediaFormValues,
  MediaListItem,
  MediaOptionsResponse,
  MediaWriteBody,
} from "./media.types";

type UploadResponse = {
  data?: {
    key: string;
    url: string;
    originalName: string;
    mimeType: string;
    size: number;
  };
};

const toComboItems = (
  options: readonly { value: string; label: string }[] | undefined,
): ComboOption[] =>
  (options ?? []).map((item) => ({ id: item.value, label: item.label }));

type MediaFormPayload = {
  mode: "create" | "edit";
  item?: MediaListItem;
};

type Props = {
  ref: ModalRefType;
};

const emptyValues = (): MediaFormValues => ({
  title: "",
  displayPage: null,
  category: null,
  altText: "",
  key: "",
  url: "",
  originalName: "",
  mimeType: "",
  size: null,
});

const toFormValues = (item?: MediaListItem): MediaFormValues => {
  if (!item) return emptyValues();
  return {
    title: item.title,
    displayPage: item.displayPage,
    category: item.category,
    altText: mediaAltText(item.altText, ""),
    key: item.key,
    url: item.url,
    originalName: item.originalName,
    mimeType: item.mimeType,
    size: item.size,
  };
};

const toWriteBody = (values: MediaFormValues): MediaWriteBody | null => {
  const title = values.title.trim();
  const url = values.url.trim();
  // آپلود → key استوریج؛ بدون آپلود → خود لینک
  const key = values.key.trim() || url;
  if (!title || !values.displayPage || !values.category || !url || !key) {
    return null;
  }

  const altText = values.altText.trim();
  const originalName = values.originalName.trim();
  const mimeType = values.mimeType.trim();

  return {
    title,
    displayPage: values.displayPage,
    category: values.category,
    altText: altText || null,
    key,
    url,
    ...(originalName ? { originalName } : {}),
    ...(mimeType ? { mimeType } : {}),
    ...(values.size != null ? { size: values.size } : {}),
  };
};

const FORM_RESET_DELAY_MS = 300;

const MediaFormModal = ({ ref }: Props) => {
  const { isOpen, setIsOpen, payload } = useModalController<MediaFormPayload>({
    ref,
  });
  const isEdit = payload?.mode === "edit";
  const editingId = isEdit ? payload?.item?.id : undefined;
  const title = isEdit ? "ویرایش رسانه" : "افزودن رسانه";
  const hasUploadedKeyRef = useRef(false);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const methods = useForm<MediaFormValues>({
    defaultValues: emptyValues(),
  });

  const resetForm = () => {
    hasUploadedKeyRef.current = false;
    methods.reset(emptyValues());
  };

  const closeAndReset = () => {
    setIsOpen(false);
    if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    resetTimerRef.current = setTimeout(resetForm, FORM_RESET_DELAY_MS);
  };

  const { mutate: saveMedia, isPending } = useApiMutation<
    unknown,
    MediaWriteBody
  >({
    url: editingId
      ? SendApi.editAndDeleteMedia(editingId)
      : SendApi.addMedia,
    method: editingId ? "PATCH" : "POST",
    invalidateQueries: [GetApi.media.key, GetApi.mediaSummary.key],
    onSuccess: () => {
      closeAndReset();
    },
  });

  useEffect(() => {
    if (!isOpen) return;
    if (resetTimerRef.current) {
      clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }
    const values = toFormValues(payload?.item);
    hasUploadedKeyRef.current = Boolean(
      values.key && values.key !== values.url,
    );
    methods.reset(values);
  }, [isOpen, payload?.item, payload?.mode, methods]);

  useEffect(
    () => () => {
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    },
    [],
  );

  const handleOpenChange = (open: boolean) => {
    if (!open && !isPending) closeAndReset();
  };

  const handleSubmit = (values: MediaFormValues) => {
    if (isPending) return;
    const body = toWriteBody(values);
    if (!body) return;
    saveMedia(body);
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
              ? "اطلاعات رسانه را ویرایش کنید."
              : "تصویر یا ویدیو مورد نظر را بارگذاری کنید"
          }
          onOpenChange={handleOpenChange}
        />
        <MediaForm
          methods={methods}
          hasUploadedKeyRef={hasUploadedKeyRef}
          submitButtonText={isEdit ? "ذخیره تغییرات" : "افزودن رسانه"}
          isPending={isPending}
          onOpenChange={handleOpenChange}
          onSubmit={handleSubmit}
        />
      </div>
    </ResponsiveModal>
  );
};

const MediaForm = ({
  methods,
  hasUploadedKeyRef,
  submitButtonText,
  isPending,
  onOpenChange,
  onSubmit,
}: {
  methods: UseFormReturn<MediaFormValues>;
  hasUploadedKeyRef: MutableRefObject<boolean>;
  submitButtonText: string;
  isPending: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: MediaFormValues) => void;
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const originalName = methods.watch("originalName");
  const size = methods.watch("size");

  const uploadMutation = useApiMutation<UploadResponse, FormData>({
    url: "/upload/file",
    method: "POST",
    successMessage: "فایل با موفقیت آپلود شد",
  });
  const isUploading = uploadMutation.isPending;

  const { data: optionsData } = useApiQuery<MediaOptionsResponse>({
    url: GetApi.mediaOptions.url,
    queryKey: GetApi.mediaOptions.key,
    hasToast: false,
  });

  const categoryItems = useMemo(
    () => toComboItems(optionsData?.data?.categories),
    [optionsData?.data?.categories],
  );
  const pageItems = useMemo(
    () => toComboItems(optionsData?.data?.displayPages),
    [optionsData?.data?.displayPages],
  );

  const applyUploadedFile = (uploaded: NonNullable<UploadResponse["data"]>) => {
    hasUploadedKeyRef.current = Boolean(uploaded.key);
    methods.setValue("key", uploaded.key ?? "", {
      shouldDirty: true,
      shouldValidate: true,
    });
    methods.setValue("url", uploaded.url, {
      shouldDirty: true,
      shouldValidate: true,
    });
    methods.setValue("originalName", uploaded.originalName ?? "", {
      shouldDirty: true,
    });
    methods.setValue("mimeType", uploaded.mimeType ?? "", { shouldDirty: true });
    methods.setValue("size", uploaded.size ?? null, { shouldDirty: true });
  };

  const handleUrlChange = (nextUrl?: string) => {
    const next = (nextUrl ?? "").trim();
    if (hasUploadedKeyRef.current) return;
    methods.setValue("key", next, {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const body = new FormData();
    body.append("file", file, file.name);
    body.append("folder", "blog");

    const result = await uploadMutation.mutateAsync({
      url: "/upload/file",
      body,
    });
    const uploaded = result.data;
    if (!uploaded?.url) return;
    applyUploadedFile(uploaded);
  };

  return (
    <RForm
      methods={methods}
      onSubmit={onSubmit}
      className="gap-16x flex flex-col"
    >
      <div className="gap-8x flex flex-col">
        <span className="heading-b6 text-font-default">فایل</span>
        <button
          type="button"
          disabled={isUploading || isPending}
          className="border-border-brandSubtle bg-surface-brandSubtle gap-8x rounded-12r p-24x flex w-full cursor-pointer flex-col items-center border border-dashed disabled:cursor-wait"
          onClick={() => fileInputRef.current?.click()}
        >
          <span className="body-base text-font-default">
            {isUploading
              ? "در حال بارگذاری..."
              : "برای بارگذاری تصویر یا ویدیو کلیک کنید"}
          </span>
          {(originalName || size != null) && (
            <span className="body-base text-font-brand">
              {[originalName, size != null ? formatMediaBytes(size) : null]
                .filter(Boolean)
                .join(" · ")}
            </span>
          )}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,video/*"
          className="hidden"
          onChange={(event) => {
            void handleFileChange(event);
          }}
        />
        <RField
          name="url"
          label="لینک ویدئو یا عکس"
          placeholder="https://..."
          validate={validators.required}
          Component={TextInput}
          isDisabled={isUploading}
          onChange={handleUrlChange}
        />
        <p className="body-xs text-font-neutral">
          برای ویدیو می‌توانید آن را در آپارات قرار دهید و لینکش را اینجا وارد
          کنید.
        </p>
      </div>
      <RField
        name="title"
        label="عنوان رسانه"
        Component={TextInput}
        placeholder="مثال: آموزش ثبت مشتری"
        validate={validators.required}
      />
      <RField
        name="displayPage"
        label="محل نمایش"
        Component={ComboboxById}
        items={pageItems}
        placeholder="صفحه را انتخاب کنید"
        validate={validators.required}
        portal
      />
      <RField
        name="category"
        label="دسته‌بندی"
        Component={ComboboxById}
        items={categoryItems}
        placeholder="دسته را انتخاب کنید"
        validate={validators.required}
        portal
      />
      <RField
        name="altText"
        label="متن جایگزین تصویر"
        Component={TextInput}
        placeholder="متن جایگزین تصویر را وارد کنید"
      />
      <ModalFooter
        onOpenChange={onOpenChange}
        submitButtonText={submitButtonText}
        isPending={isPending || isUploading}
      />
    </RForm>
  );
};

export default MediaFormModal;
